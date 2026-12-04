import { ProductRepository } from "../repositories/product.repository";
import { createProductInput } from "../schemas/product.schema";

export class ProductService {
    constructor(
        private readonly productRepository: ProductRepository
    ) {}

    async create(data: createProductInput) {
        return this.productRepository.create(data);
    }

    async findAll() {
        return this.productRepository.findAll();
    }
}