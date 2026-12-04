import { z } from "zod";

export const createProductSchema = z.object({
    name: z.string().trim().min(1).max(250),
    description: z.string().trim().max(2000).optional(),
    priceInCents: z.number().int().positive().max(2000000000)
});

export type createProductInput = z.infer<typeof createProductSchema>;