 import Stripe from "stripe";
import { PaymentStatus } from "@prisma/client";
import { PaymentRepository } from "../repositories/payment.repository";
import { StripeGetway } from "../getways/stripe.getway";
import { CreatePaymentInput } from "../schemas/payment.schema";
import { AppError } from "../errors/app.error";

export class PaymentService {

    constructor(
        private readonly paymentRepository: PaymentRepository,
        private readonly stripeGetway: StripeGetway
    ) {}

    async create(
        orderId: string,
        data: CreatePaymentInput,
        idempotencyKey: string
    ) {

        const reservation = await this.paymentRepository.reserve({
            orderId,
            idempotencyKey,
            paymentMethodId: data.paymentMethodId
        });

        const payment = reservation.payment;

        if (!reservation.created) {
            return {
                payment: await this.findById(payment.id),
                created: false
            };
        }

        let intent: Stripe.PaymentIntent;

        try {

            intent = await this.stripeGetway.createPayment({
                amountInCents: payment.amountInCents,
                reference: payment.id,
                idempotencyKey: payment.id,
                paymentMethodId: data.paymentMethodId
            });

        } catch (error) {

            const failedIntent =
                error instanceof Stripe.errors.StripeError
                    ? error.payment_intent
                    : undefined;

            if (
                error instanceof Stripe.errors.StripeCardError &&
                error.code === "card_declined" &&
                (
                    !failedIntent ||
                    failedIntent.status === "requires_payment_method"
                )
            ) {
                const declinedPayment =
                    await this.paymentRepository.complete(payment.id, {
                        status: PaymentStatus.DECLINED,
                        gatewayId: failedIntent?.id ?? null,
                        gatewayStatus: failedIntent?.status ?? null,
                        description: "Pagamento recusado pelo Stripe"
                    });

                return {
                    payment: declinedPayment,
                    created: true
                };
            }

            const definitiveFailure =
                !failedIntent && (
                    error instanceof Stripe.errors.StripeAuthenticationError ||
                    (
                        error instanceof Stripe.errors.StripeInvalidRequestError &&
                        ["amount_too_small", "amount_too_large"]
                            .includes(error.code ?? "")
                    )
                );

            await this.paymentRepository.complete(payment.id, {
                status: definitiveFailure
                    ? PaymentStatus.FAILED
                    : PaymentStatus.UNKNOWN,

                gatewayId: failedIntent?.id ?? null,
                gatewayStatus: failedIntent?.status ?? null,

                description: definitiveFailure
                    ? "Solicitação rejeitada pelo gateway"
                    : "Não foi possível confirmar o resultado do pagamento"
            });

            const timeout =
                error instanceof Stripe.errors.StripeConnectionError &&
                /timeout|timed out/i.test(error.message);

            throw new AppError(
                timeout
                    ? "Tempo limite da integração excedido"
                    : "Falha na comunicação com o gateway de pagamento",
                timeout ? 504 : 502,
                timeout
                    ? "PAYMENT_GATEWAY_TIMEOUT"
                    : "PAYMENT_GATEWAY_ERROR"
            );
        }

        if (
            intent.amount !== payment.amountInCents ||
            intent.currency !== payment.currency.toLowerCase() ||
            intent.livemode ||
            (
                intent.status === "succeeded" &&
                intent.amount_received !== payment.amountInCents
            )
        ) {
            await this.paymentRepository.complete(payment.id, {
                status: PaymentStatus.UNKNOWN,
                gatewayId: intent.id,
                gatewayStatus: intent.status,
                description: "Divergência nos dados retornados pelo gateway"
            });

            throw new AppError(
                "Divergência no resultado do pagamento",
                502,
                "PAYMENT_GATEWAY_MISMATCH"
            );
        }

        const status = this.mapStatus(intent);

        const updatedPayment =
            await this.paymentRepository.complete(payment.id, {
                status,
                gatewayId: intent.id,
                gatewayStatus: intent.status,
                description: `Pagamento processado: ${status}`
            });

        return {
            payment: updatedPayment,
            created: true
        };
    }

    async findById(id: string) {

        const payment = await this.paymentRepository.findById(id);

        if (!payment) {
            throw new AppError(
                "Pagamento não encontrado",
                404,
                "PAYMENT_NOT_FOUND"
            );
        }

        return payment;
    }

    private mapStatus(intent: Stripe.PaymentIntent): PaymentStatus {

        switch (intent.status) {

            case "succeeded":
                return PaymentStatus.APPROVED;

            case "processing":
                return PaymentStatus.PROCESSING;

            case "requires_payment_method":
                return intent.last_payment_error?.code === "card_declined"
                    ? PaymentStatus.DECLINED
                    : PaymentStatus.PENDING;

            case "requires_action":
            case "requires_confirmation":
            case "requires_capture":
                return PaymentStatus.PENDING;

            case "canceled":
                return PaymentStatus.CANCELED;

            default:
                return PaymentStatus.UNKNOWN;
        }
    }
}