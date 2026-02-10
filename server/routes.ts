import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  const openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });

  // Interview Generation
  app.post(api.interviews.generate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { role, difficulty } = api.interviews.generate.input.parse(req.body);

      const prompt = `Generate 10 interview questions for a ${role} position. Difficulty: ${difficulty}.
      Return strictly in JSON format:
      {
        "questions": ["Question 1", "Question 2", ..., "Question 10"],
        "modelAnswers": ["Brief ideal answer 1", "Brief ideal answer 2", ..., "Brief ideal answer 10"]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // using gpt-4o as it is a good default for reasoning
        messages: [
          { role: "system", content: "You are a senior technical interviewer." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate questions");

      const parsed = JSON.parse(content);

      const interview = await storage.createInterview({
        userId: (req.user as User).id,
        role,
        difficulty,
        questions: parsed.questions,
        modelAnswers: parsed.modelAnswers,
      });

      res.status(201).json(interview);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to generate interview" });
    }
  });

  // Get Interview
  app.get(api.interviews.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const interview = await storage.getInterview(Number(req.params.id));
    if (!interview) return res.sendStatus(404);
    if (interview.userId !== (req.user as User).id) return res.sendStatus(403);

    const evaluation = await storage.getEvaluationByInterviewId(interview.id);

    // Don't send model answers if not evaluated yet? 
    // Actually user might want to see them after answering.
    // For now, let's send them.

    res.json({ interview, evaluation });
  });

  // List Interviews
  app.get(api.interviews.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const interviews = await storage.getInterviewsByUser((req.user as User).id);
    const results = await Promise.all(interviews.map(async (interview) => {
        const evaluation = await storage.getEvaluationByInterviewId(interview.id);
        return { ...interview, evaluation };
    }));

    res.json(results);
  });

  // Evaluate Interview
  app.post(api.interviews.evaluate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const interviewId = Number(req.params.id);
      const { userAnswers } = api.interviews.evaluate.input.parse(req.body);

      const interview = await storage.getInterview(interviewId);
      if (!interview) return res.sendStatus(404);
      if (interview.userId !== (req.user as User).id) return res.sendStatus(403);

      // Check if already evaluated
      const existingEval = await storage.getEvaluationByInterviewId(interviewId);
      if (existingEval) {
          return res.status(400).json({ message: "Interview already evaluated" });
      }

      const questions = interview.questions as string[];
      const modelAnswers = interview.modelAnswers as string[];

      const evaluationPrompt = `Evaluate the following interview responses.
      
      ${questions.map((q, i) => `
      Q${i+1}: ${q}
      Model Answer: ${modelAnswers[i]}
      User Answer: ${userAnswers[i]}
      `).join('\n')}

      Return strictly in JSON format:
      {
        "score": number (0-100),
        "feedback": "Overall feedback on performance.",
        "analysis": [
          {
            "question": "The original question",
            "isCorrect": boolean,
            "explanation": "Why the user's answer was correct or incorrect",
            "correctAnswer": "The ideal answer to show if the user was wrong"
          }
        ]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert interviewer evaluating a candidate." },
          { role: "user", content: evaluationPrompt }
        ],
        response_format: { type: "json_object" }
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to evaluate");

      const parsed = JSON.parse(content);

      const evaluation = await storage.createEvaluation({
        interviewId,
        userId: (req.user as User).id,
        userAnswers,
        score: parsed.score,
        feedback: parsed.feedback,
        analysis: parsed.analysis,
      });

      res.status(201).json(evaluation);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to evaluate interview" });
    }
  });

  return httpServer;
}
