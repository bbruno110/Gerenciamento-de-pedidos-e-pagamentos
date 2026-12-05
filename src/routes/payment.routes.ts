import { Router } from "express";
import { PaymentRepository } from "../repositories/payment.repository";
import { PaymentService } from "../services/payment.service";
import { PaymentController } from "../controllers/payment.controller";
import { StripeGetway } from "../getways/stripe.getway";

const router = Router();

export const orderPaymentRoutes = Router();

const paymentRepository = new PaymentRepository();
const stripeGetway = new StripeGetway();

const paymentService = new PaymentService(
    paymentRepository,
    stripeGetway
);

const paymentController = new PaymentController(paymentService);

/**
 * @openapi
 * components:
 *   schemas:
 *     CreatePaymentInput:
 *       type: object
 *       required:
 *         - paymentMethodId
 *       properties:
 *         paymentMethodId:
 *           type: string
 *           enum:
 *             - pm_card_visa
 *             - pm_card_visa_chargeDeclined
 *             - pm_card_visa_chargeDeclinedInsufficientFunds
 *           example: pm_card_visa
 *
 *     PaymentHistory:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         paymentId:
 *           type: string
 *           format: uuid
 *         previousStatus:
 *           type: string
 *           nullable: true
 *         newStatus:
 *           type: string
 *           example: APPROVED
 *         description:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     Payment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         orderId:
 *           type: string
 *           format: uuid
 *         gatewayId:
 *           type: string
 *           nullable: true
 *           example: pi_example
 *         idempotencyKey:
 *           type: string
 *           example: pagamento-001
 *         paymentMethodId:
 *           type: string
 *           nullable: true
 *           example: pm_card_visa
 *         amountInCents:
 *           type: integer
 *           example: 4990
 *         currency:
 *           type: string
 *           example: BRL
 *         method:
 *           type: string
 *           example: CARD
 *         provider:
 *           type: string
 *           example: STRIPE
 *         status:
 *           type: string
 *           enum:
 *             - PROCESSING
 *             - PENDING
 *             - APPROVED
 *             - DECLINED
 *             - FAILED
 *             - UNKNOWN
 *             - CANCELED
 *             - REFUNDED
 *             - EXPIRED
 *           example: APPROVED
 *         gatewayStatus:
 *           type: string
 *           nullable: true
 *           example: succeeded
 *         simulated:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         paidAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         history:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PaymentHistory'
 */



/**
 * @openapi
 * /orders/{id}/payments:
 *   post:
 *     tags: [Payments]
 *     summary: Processar pagamento
 *     description: Processa um pagamento no Sandbox do Stripe e persiste o resultado.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID do pedido
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *           pattern: '^[a-zA-Z0-9_-]+$'
 *         example: pagamento-001
 *         description: Chave única para evitar cobranças duplicadas.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePaymentInput'
 *     responses:
 *       200:
 *         description: Pagamento existente retornado por idempotência
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       201:
 *         description: Tentativa de pagamento criada, aprovada ou não
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Pedido não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Conflito de pagamento ou idempotência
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
 *       422:
 *         description: Valor do pagamento fora do limite permitido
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
 *       502:
 *         description: Falha na integração com o Stripe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       504:
 *         description: Tempo limite da integração excedido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
orderPaymentRoutes.post("/:id/payments", (req, res, next) =>
    paymentController.create(req, res, next)
);

/**
 * @openapi
 * /payments/{id}:
 *   get:
 *     tags: [Payments]
 *     summary: Consultar pagamento
 *     description: Retorna o pagamento persistido e seu histórico de estados.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID local do pagamento
 *     responses:
 *       200:
 *         description: Pagamento encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: UUID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Pagamento não encontrado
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
router.get("/:id", (req, res, next) =>
    paymentController.findById(req, res, next)
);

export default router;