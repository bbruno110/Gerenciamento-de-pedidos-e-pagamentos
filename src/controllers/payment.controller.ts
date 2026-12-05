import { Request, Response, NextFunction } from "express";
import { PaymentService } from "../services/payment.service";
import { orderIdSchema } from "../schemas/order.schema";

import {
    createPaymentSchema,
    paymentIdSchema,
    idempotencyKeySchema
} from "../schemas/payment.schema";

export class PaymentController {

    constructor(
        private readonly paymentService: PaymentService
    ) {}

    async create(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {

            const orderId = orderIdSchema.parse(req.params.id)
                .toLowerCase();

            const data = createPaymentSchema.parse(req.body);

            const idempotencyKey = idempotencyKeySchema.parse(
                req.headers["idempotency-key"]
            );

            const result = await this.paymentService.create(
                orderId,
                data,
                idempotencyKey
            );

            res.status(result.created ? 201 : 200)
                .json(result.payment);

        } catch (error) {
            next(error);
        }
    }

    async findById(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {

            const id = paymentIdSchema.parse(req.params.id);

            const payment = await this.paymentService.findById(id);

            res.status(200).json(payment);

        } catch (error) {
            next(error);
        }
    }
}