import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../config/swagger";

const router = Router();

router.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

router.get("/docs.json", (req, res) =>{
    return res.json(swaggerSpec);
});

export default router;