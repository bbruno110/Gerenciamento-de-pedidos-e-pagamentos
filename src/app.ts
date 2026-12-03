import express from "express";
import helmet from "helmet";
import routes from "./routes";

const app = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(express.json());

app.use(routes);

export default app;