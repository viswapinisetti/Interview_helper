import { z } from 'zod';
import { insertUserSchema, insertInterviewSchema, insertEvaluationSchema, interviews, evaluations, users } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: insertUserSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  interviews: {
    generate: {
      method: 'POST' as const,
      path: '/api/interviews/generate' as const,
      input: z.object({
        role: z.string().min(1, "Role is required"),
        difficulty: z.enum(['Easy', 'Medium', 'Hard']),
      }),
      responses: {
        201: z.custom<typeof interviews.$inferSelect>(), // Returns interview with questions
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        500: errorSchemas.internal,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/interviews/:id' as const,
      responses: {
        200: z.object({
          interview: z.custom<typeof interviews.$inferSelect>(),
          evaluation: z.custom<typeof evaluations.$inferSelect>().optional(),
        }),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/interviews' as const,
      responses: {
        200: z.array(z.custom<typeof interviews.$inferSelect & { evaluation?: typeof evaluations.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    evaluate: {
      method: 'POST' as const,
      path: '/api/interviews/:id/evaluate' as const,
      input: z.object({
        userAnswers: z.array(z.string()),
      }),
      responses: {
        201: z.custom<typeof evaluations.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type RegisterInput = z.infer<typeof api.auth.register.input>;
export type LoginInput = z.infer<typeof api.auth.login.input>;
export type GenerateInterviewInput = z.infer<typeof api.interviews.generate.input>;
export type EvaluateInterviewInput = z.infer<typeof api.interviews.evaluate.input>;
