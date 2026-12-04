import { Router } from "express";
import swaggerRoutes from './swagger.routes';
import healthRoutes from "./health.routes";

const router = Router();

router.use(swaggerRoutes);
router.use("/health", healthRoutes);

export default router;