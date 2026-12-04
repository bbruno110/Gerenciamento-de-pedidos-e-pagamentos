import "dotenv/config";
import app from './app';
import prisma from "./config/database";

const port = Number(process.env.PORT ?? 3000);

async function startServer(): Promise<void> {
    try{
        await prisma.$connect();
        console.log("Conexao com Banco realizada.")
        app.listen(port, () => {
            console.log(`http://localhost:${port}`);
        });
    }catch(error){
        console.error("Erro ao iniciar a aplicação: ", error);
        process.exit(1);
    }
}

startServer();