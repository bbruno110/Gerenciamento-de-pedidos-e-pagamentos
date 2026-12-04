import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/app.error";

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void {
    if(res.headersSent){
        next(error);
        return;
    }
    if(error instanceof AppError){
        res.status(error.statusCode).json({
            message: error.message,
            code: error.code
        });

        return;
    }

     if(error instanceof ZodError){
        res.status(400).json({
            message: "Dados inválidos",
            code: "VALIDATION_ERROR",
            details: error.issues.map((issue) => ({
                field: issue.path.join("."),
                code: issue.code
            }))
        });
        return;
    }

    if(error instanceof SyntaxError && "type" in error && error.type === "entity.parse.failed"){
        res.status(400).json({
            message: "JSON inválido",
            code: "INVALID_JSON"
        });
        return;
    }
    if(error instanceof Error && "type" in error && error.type === "entity.too.large"){
        res.status(413).json({
            message: "Requisição muito grande",
            code: "PAYLOAD_TOO_LARGE"
        });
        return;
    }
    console.error(
        "error: ", error instanceof Error ? error.name : "desconhecido"
    );

    res.status(500).json({
        message: "Error do servidor",
        code: "INTERNAL_SERVER_ERROR"
    });
}