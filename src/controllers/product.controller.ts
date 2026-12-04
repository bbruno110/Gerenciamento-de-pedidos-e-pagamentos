import { Request, Response, NextFunction } from "express";
import { ProductService } from "../services/product.service";
import { createProductSchema } from "../schemas/product.schema";

export class ProductController {
    constructor(
        private readonly productService: ProductService
    )    {}

    async create(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try{
            const data = createProductSchema.parse(req.body);
            const product = await this.productService.create(data);
            res.status(201).json(product);
        }catch(error){
            next(error);
        }
    }

    async findAll(
        _req: Request,
        res: Response,
        next:NextFunction
    ): Promise<void> {
        try{
            const products = await this.productService.findAll();
            res.status(200).json(products);
        }catch(error){
            next(error);
        }

    }

}