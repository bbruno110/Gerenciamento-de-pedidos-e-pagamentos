import { Request, Response, NextFunction } from "express";
import { OrderService } from "../services/order.service";
import {
    createOrderSchema,
    orderIdSchema
} from "../schemas/order.schema";

export class OrderController {

    constructor(
        private readonly orderService: OrderService
    ) {}

    async create(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const data = createOrderSchema.parse(req.body);

            const order = await this.orderService.create(data);

            res.status(201).json(order);
        } catch (error) {
            next(error);
        }
    }

    async findAll(
        _req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const orders = await this.orderService.findAll();

            res.status(200).json(orders);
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
            const id = orderIdSchema.parse(req.params.id);

            const order = await this.orderService.findById(id);

            res.status(200).json(order);
        } catch (error) {
            next(error);
        }
    }
}