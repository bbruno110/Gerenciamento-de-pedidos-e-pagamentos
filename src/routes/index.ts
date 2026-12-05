import { Router } from "express";
import swaggerRoutes from "./swagger.routes";
import healthRoutes from "./health.routes";
import productRoutes from "./product.routes";
import orderRoutes from "./order.routes";

import paymentRoutes, {
    orderPaymentRoutes
} from "./payment.routes";

const router = Router();

router.use(swaggerRoutes);
router.use("/health", healthRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/orders", orderPaymentRoutes);
router.use("/payments", paymentRoutes);

export default router;