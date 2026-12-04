import { z } from "zod";

export const paymentIdSchema = z.uuid();

export const idempotencyKeySchema = z.string()
    .min(1)
    .max(255)
    .regex(/^[a-zA-Z0-9_-]+$/);

export const createPaymentSchema = z.object({
    paymentMethodId: z.enum([
        "pm_card_visa",
        "pm_card_visa_chargeDeclined",
        "pm_card_visa_chargeDeclinedInsufficientFunds"
    ])
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;