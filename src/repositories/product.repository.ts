import prisma from "../config/database";
import { createProductInput } from "../schemas/product.schema";

export class ProductRepository {
    async create(data: createProductInput) {
        return prisma.product.create({
            data: {
                name: data.name,
                description: data.description ?? null,
                priceInCents: data.priceInCents
            }
        });
    }
    async findAll(){
        return prisma.product.findMany({
            orderBy:{
                createdAt: "desc"
            }
        })
    }
}