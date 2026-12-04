import { Router } from "express";
import { HealthController } from "../controllers/health.controller";

const router = Router();
const healthController = new HealthController();

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Verifica a disponibilidade da API
 *     description: Retorna o status atual e o tempo de execução da aplicação.
 *     responses:
 *       200:
 *         description: API disponível
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - status
 *                 - timestamp
 *                 - uptime
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2026-12-04T12:00:00.000Z"
 *                 uptime:
 *                   type: number
 *                   description: Tempo de execução em segundos
 *                   example: 120.5
 */
router.get("/", healthController.check);

export default router;