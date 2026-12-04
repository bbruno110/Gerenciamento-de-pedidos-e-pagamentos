import prisma from "../config/database";

export interface CreateOrderData {
    customerName: string;
    customerEmail: string | null;
    totalInCents: number;
    items: {
        productId: string;
        quantity: number;
        unitPriceInCents: number;
    }[];
}

export class OrderRepository {

    async findProductsByIds(ids: string[]) {
        return prisma.product.findMany({
            where: {
                id: {
                    in: ids
                }
            }
        });
    }

    async create(data: CreateOrderData) {
        return prisma.order.create({
            data: {
                customerName: data.customerName,
                customerEmail: data.customerEmail,
                totalInCents: data.totalInCents,

                items: {
                    create: data.items
                }
            },
            include: {
                items: true
            }
        });
    }

    async findAll() {
        return prisma.order.findMany({
            include: {
                items: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });
    }

    async findById(id: string) {
        return prisma.order.findUnique({
            where: {
                id
            },
            include: {
                items: true
            }
        });
    }
}