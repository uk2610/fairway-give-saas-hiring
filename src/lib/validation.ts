import { z } from "zod";

export const signUpSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
  fullName: z.string().trim().min(2).max(120),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
});

export const planSchema = z.object({
  planType: z.enum(["monthly", "yearly"]),
});

export const addScoreSchema = z.object({
  value: z.number().int().min(1).max(45),
  date: z.iso.date(),
});

export const charitySelectionSchema = z.object({
  charityId: z.uuid(),
  contributionPercentage: z.number().min(10).max(100),
});

export const createCharitySchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(4).max(280).optional(),
  isActive: z.boolean().optional(),
});

export const updateCharitySchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(4).max(280).optional(),
  isActive: z.boolean().optional(),
});

export const updateWinnerProofSchema = z.object({
  winnerId: z.uuid(),
  proofStatus: z.enum(["approved", "rejected"]),
});

export const submitWinnerProofSchema = z.object({
  winnerId: z.uuid(),
  proofUrl: z.url(),
});
