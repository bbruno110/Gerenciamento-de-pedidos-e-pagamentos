import { Router } from "express";
import swaggerRoutes from './swagger.routes';

const router = Router();

router.use(swaggerRoutes);

export default router;