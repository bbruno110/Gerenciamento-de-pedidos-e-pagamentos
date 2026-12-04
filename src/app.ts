import express from "express";
import helmet from "helmet";
import routes from "./routes";
import { AppError } from "./errors/app.error";
import { errorHandler } from "./middlewares/error.middleware";

const app = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(express.json());

app.use(routes);

app.use((_req, _res, next) => {
    next(new AppError(
        "Rota não encontrada",
        404,
        "ROUTE_NOT_FOUND"
    ));
});

app.use(errorHandler);

export default app;