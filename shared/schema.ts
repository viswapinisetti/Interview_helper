import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const interviews = pgTable("interviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  role: text("role").notNull(),
  difficulty: text("difficulty").notNull(), // 'Easy', 'Medium', 'Hard'
  questions: jsonb("questions").notNull(), // Array of question strings
  modelAnswers: jsonb("model_answers").notNull(), // Array of model answer strings (hidden from user initially)
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluations = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  interviewId: integer("interview_id").notNull(),
  userId: integer("user_id").notNull(),
  userAnswers: jsonb("user_answers").notNull(), // Array of user provided answers
  score: integer("score").notNull(), // 0-100 or 0-10
  feedback: text("feedback").notNull(), // Detailed feedback
  analysis: jsonb("analysis"), // Array of {question, isCorrect, explanation, correctAnswer}
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  interviews: many(interviews),
  evaluations: many(evaluations),
}));

export const interviewsRelations = relations(interviews, ({ one, many }) => ({
  user: one(users, {
    fields: [interviews.userId],
    references: [users.id],
  }),
  evaluations: many(evaluations),
}));

export const evaluationsRelations = relations(evaluations, ({ one }) => ({
  interview: one(interviews, {
    fields: [evaluations.interviewId],
    references: [interviews.id],
  }),
  user: one(users, {
    fields: [evaluations.userId],
    references: [users.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertInterviewSchema = createInsertSchema(interviews).pick({
  role: true,
  difficulty: true,
});

export const insertEvaluationSchema = createInsertSchema(evaluations).pick({
  interviewId: true,
  userAnswers: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = z.infer<typeof insertInterviewSchema>;
export type Evaluation = typeof evaluations.$inferSelect;
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;
