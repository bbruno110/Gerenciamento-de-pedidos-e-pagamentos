import { createOrderInput } from "../schemas/order.schema";
import { AppError } from "../errors/app.error";
import { OrderRepository } from "../repositories/order.repository";

export class OrderService {

    constructor(
        private readonly orderRepository: OrderRepository
    ) {}

    async create(data: createOrderInput) {

        const productIds = data.items.map(item => item.productId);

        if (new Set(productIds).size !== productIds.length) {
            throw new AppError(
                "O pedido possui produtos duplicados",
                400,
                "DUPLICATE_PRODUCTS"
            );
        }

        const products = await this.orderRepository
            .findProductsByIds(productIds);

        const productMap = new Map(
            products.map(product => [product.id, product])
        );

        let totalInCents = 0;

        const items = data.items.map(item => {

            const product = productMap.get(item.productId);

            if (!product) {
                throw new AppError(
                    "Produto não encontrado",
                    404,
                    "PRODUCT_NOT_FOUND"
                );
            }

            if (!product.active) {
                throw new AppError(
                    "Produto está inativo",
                    422,
                    "INACTIVE_PRODUCT"
                );
            }

            const subtotal = product.priceInCents * item.quantity;

            if (
                !Number.isSafeInteger(subtotal) ||
                subtotal > 2147483647 - totalInCents
            ) {
                throw new AppError(
                    "Valor total excede o limite permitido",
                    422,
                    "ORDER_TOTAL_LIMIT_EXCEEDED"
                );
            }

            totalInCents += subtotal;

            return {
                productId: product.id,
                quantity: item.quantity,
                unitPriceInCents: product.priceInCents
            };
        });

        return this.orderRepository.create({
            customerName: data.customerName,
            customerEmail: data.customerEmail ?? null,
            totalInCents,
            items
        });
    }

    async findAll() {
        return this.orderRepository.findAll();
    }

    async findById(id: string) {
        const order = await this.orderRepository.findById(id);

        if (!order) {
            throw new AppError(
                "Pedido não encontrado",
                404,
                "ORDER_NOT_FOUND"
            );
        }

        return order;
    }
}