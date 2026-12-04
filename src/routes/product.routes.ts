import { Router } from "express";
import { ProductRepository } from "../repositories/product.repository";
import { ProductService } from "../services/product.service";
import { ProductController } from "../controllers/product.controller";

const router = Router();

const productRepository = new ProductRepository();
const productService = new ProductService(productRepository);
const productController = new ProductController(productService);

/**
 * @openapi
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           example: Teclado mecânico
 *         description:
 *           type: string
 *           nullable: true
 *           example: Teclado USB
 *         priceInCents:
 *           type: integer
 *           example: 15999
 *         active:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateProductInput:
 *       type: object
 *       required:
 *         - name
 *         - priceInCents
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 250
 *           example: Teclado mecânico
 *         description:
 *           type: string
 *           maxLength: 2000
 *           example: Teclado USB
 *         priceInCents:
 *           type: integer
 *           minimum: 1
 *           maximum: 2147483647
 *           example: 15999
 *
 *     ErrorResponse:
 *       type: object
 *       required:
 *         - message
 *         - code
 *       properties:
 *         message:
 *           type: string
 *           example: Dados inválidos
 *         code:
 *           type: string
 *           example: VALIDATION_ERROR
 *         details:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *                 example: priceInCents
 *               code:
 *                 type: string
 *                 example: too_small
 */

/**
 * @openapi
 * /products:
 *   post:
 *     tags: [Products]
 *     summary: Cadastrar produto
 *     description: Cadastra um novo produto com preço em centavos.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductInput'
 *     responses:
 *       201:
 *         description: Produto cadastrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       413:
 *         description: Requisição muito grande
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/", (req, res, next) =>
    productController.create(req, res, next)
);

/**
 * @openapi
 * /products:
 *   get:
 *     tags: [Products]
 *     summary: Listar produtos
 *     description: Retorna todos os produtos cadastrados.
 *     responses:
 *       200:
 *         description: Produtos consultados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/", (req, res, next) =>
    productController.findAll(req, res, next)
);

export default router;