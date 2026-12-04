import Stripe from "stripe";

export interface CreatePaymentInput {
    amountInCents: number;
    reference: string;
    idempotencyKey: string;
    paymentMethodId: string;
}

export class StripeGetway {
    private readonly client: Stripe;

    constructor(){
        const secretKey = process.env.STRIPE_SECRET_KEY;

        if(!secretKey || !secretKey.startsWith("sk_test_")){
            throw new Error(
                "chave não configurada"
            );
        }
        this.client = new Stripe(secretKey, {
            timeout: 10000,
            maxNetworkRetries: 0
        });
    }

    async createPayment(input: CreatePaymentInput): Promise<Stripe.PaymentIntent>{
        return this.client.paymentIntents.create(
            {
                amount: input.amountInCents,
                currency: "brl",
                allowed_payment_method_types: ["card"],
                payment_method: input.paymentMethodId,
                confirm: true,
                metadata: {
                    reference: input.reference
                }
            },
            {
                idempotencyKey: input.idempotencyKey
            }
        );
    }

    async findPayment(getwayId: string): Promise<Stripe.PaymentIntent>{
        return this.client.paymentIntents.retrieve(getwayId);
    }
}