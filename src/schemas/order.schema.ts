import { z } from "zod";

export const orderIdSchema = z.uuid();

export const createOrderSchema = z.object({
    customerName: z.string().trim().min(1).max(150),

    customerEmail:  z.string().trim().max(255).optional(),

    items: z.array(
        z.object({
            productId: z.uuid().transform(id => id.toLowerCase()),
            quantity: z.number().int().positive().max(2147483647)
        })
    ).min(1)
});

export type createOrderInput = z.infer<typeof createOrderSchema>;