import "dotenv/config";
import  { randomUUID } from "node:crypto";
import { StripeGetway } from "../getways/stripe.getway";

async function checkgateway(): Promise<void> {
    try{
        const gateway = new StripeGetway();
        
        const payment = await gateway.createPayment({
            amountInCents: 4990,
            reference: randomUUID(),
            idempotencyKey: randomUUID(),
            paymentMethodId: "pm_card_visa"
        });
        console.log("Pagamento feito com sucesso");

        console.log({
            id: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            simulated: !payment.livemode
        })
        const result = await gateway.findPayment(payment.id);
        console.log("status: ", result.status);
    }catch(error){
            console.error(
            "Erro na integração:",
            error instanceof Error
                ? error.message
                : "Erro desconhecido"
            );

        process.exitCode = 1;
    }
}

checkgateway();