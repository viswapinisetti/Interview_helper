import { db } from "./db";
import { users, interviews, evaluations, type User, type InsertUser, type Interview, type InsertInterview, type Evaluation, type InsertEvaluation } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createInterview(interview: InsertInterview & { userId: number, questions: any, modelAnswers: any }): Promise<Interview>;
  getInterview(id: number): Promise<Interview | undefined>;
  getInterviewsByUser(userId: number): Promise<Interview[]>;

  createEvaluation(evaluation: InsertEvaluation & { score: number, feedback: string, userId: number }): Promise<Evaluation>;
  getEvaluationByInterviewId(interviewId: number): Promise<Evaluation | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createInterview(interview: InsertInterview & { userId: number, questions: any, modelAnswers: any }): Promise<Interview> {
    const [newInterview] = await db.insert(interviews).values(interview).returning();
    return newInterview;
  }

  async getInterview(id: number): Promise<Interview | undefined> {
    const [interview] = await db.select().from(interviews).where(eq(interviews.id, id));
    return interview;
  }

  async getInterviewsByUser(userId: number): Promise<Interview[]> {
    return await db.select().from(interviews).where(eq(interviews.userId, userId)).orderBy(desc(interviews.createdAt));
  }

  async createEvaluation(evaluation: InsertEvaluation & { score: number, feedback: string, userId: number }): Promise<Evaluation> {
    const [newEvaluation] = await db.insert(evaluations).values(evaluation).returning();
    return newEvaluation;
  }

  async getEvaluationByInterviewId(interviewId: number): Promise<Evaluation | undefined> {
    const [evaluation] = await db.select().from(evaluations).where(eq(evaluations.interviewId, interviewId));
    return evaluation;
  }
}

export const storage = new DatabaseStorage();
