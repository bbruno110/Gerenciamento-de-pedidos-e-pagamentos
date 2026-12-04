import { Prisma, PaymentStatus, OrderStatus } from "@prisma/client";
import prisma from "../config/database";
import { AppError } from "../errors/app.error";

export interface ReservePaymentData {
    orderId: string;
    idempotencyKey: string;
    paymentMethodId: string;
}

export class PaymentRepository {

    async reserve(data: ReservePaymentData) {
        try {
            return await prisma.$transaction(async (tx) => {

                const existing = await tx.payment.findUnique({
                    where: {
                        idempotencyKey: data.idempotencyKey
                    }
                });

                if (existing) {

                    if (
                        existing.orderId !== data.orderId ||
                        existing.paymentMethodId !== data.paymentMethodId
                    ) {
                        throw new AppError(
                            "Chave de idempotência utilizada com outros dados",
                            409,
                            "IDEMPOTENCY_CONFLICT"
                        );
                    }

                    return {
                        payment: existing,
                        created: false
                    };
                }

                const order = await tx.order.findUnique({
                    where: {
                        id: data.orderId
                    }
                });

                if (!order) {
                    throw new AppError(
                        "Pedido não encontrado",
                        404,
                        "ORDER_NOT_FOUND"
                    );
                }

                if (order.status !== OrderStatus.AWAITING_PAYMENT) {
                    throw new AppError(
                        "Pedido não está disponível para pagamento",
                        409,
                        "ORDER_NOT_PAYABLE"
                    );
                }

                const activePayment = await tx.payment.findFirst({
                    where: {
                        orderId: order.id,
                        status: {
                            in: [
                                PaymentStatus.PROCESSING,
                                PaymentStatus.PENDING,
                                PaymentStatus.UNKNOWN,
                                PaymentStatus.APPROVED
                            ]
                        }
                    }
                });

                if (activePayment) {
                    throw new AppError(
                        "Pedido já possui um pagamento ativo",
                        409,
                        "PAYMENT_ALREADY_EXISTS"
                    );
                }

                const payment = await tx.payment.create({
                    data: {
                        orderId: order.id,
                        idempotencyKey: data.idempotencyKey,
                        paymentMethodId: data.paymentMethodId,
                        amountInCents: order.totalInCents,
                        status: PaymentStatus.PROCESSING,
                        history: {
                            create: {
                                newStatus: PaymentStatus.PROCESSING,
                                description: "Pagamento iniciado"
                            }
                        }
                    }
                });

                return {
                    payment,
                    created: true
                };

            }, {
                isolationLevel: Prisma.TransactionIsolationLevel.Serializable
            });

        } catch (error) {

            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                ["P2034", "P2002"].includes(error.code)
            ) {
                throw new AppError(
                    "Conflito de pagamento. Tente novamente com a mesma chave",
                    409,
                    "PAYMENT_CONFLICT"
                );
            }

            throw error;
        }
    }

    async findById(id: string) {
        return prisma.payment.findUnique({
            where: {
                id
            },
            include: {
                history: {
                    orderBy: {
                        createdAt: "asc"
                    }
                }
            }
        });
    }
}