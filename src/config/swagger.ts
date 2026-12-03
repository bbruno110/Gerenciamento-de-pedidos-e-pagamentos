import swaggerJsdoc from "swagger-jsdoc";
import path from   "node:path";

const routesPath = path.resolve(__dirname, "../routes").replace(/\\/g, "/");

const options: swaggerJsdoc.Options = {
    failOnErrors: true,

    definition:{
        openapi: "3.0.3",

        info:{
            title: "Desafio Tecnico",
            version: '1.0.0',
            description: "API para gerenciamento de pedidos e transações de pagamentos",
        },

        servers: [
            {
                url: "/",
                description: "Servidor da API",
            },
        ],
        tags:[
            {
                name: "Health",
                description: "Monitoramento da API",
            },
        ],
    },
    apis: [`${routesPath}/**/*.{ts,js}`],
};

export const swaggerSpec = swaggerJsdoc(options);