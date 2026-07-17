import { z } from "zod/v4";

export const createDocumentSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.unknown().optional(),
  ownerId: z.string().min(1),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.unknown().optional(),
});

export const shareDocumentSchema = z.object({
  userId: z.string().min(1),
  permission: z.enum(["view", "edit"]).optional(),
});
