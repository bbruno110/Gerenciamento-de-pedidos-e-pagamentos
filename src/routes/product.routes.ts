import { Router } from "express";
import { ProductRepository } from "../repositories/product.repository";
import { ProductService } from "../services/product.service";
import { ProductController } from "../controllers/product.controller";

const router = Router();

const productRepository = new ProductRepository();
const productService = new ProductService(productRepository);
const productController = new ProductController(productService);

router.post("/products", (req, res, next) =>
    productController.create(req, res, next)
);

router.get("/products", (req, res, next) =>
    productController.findAll(req, res, next)
);

export default router;