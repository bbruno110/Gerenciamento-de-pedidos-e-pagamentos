# Gerenciamento de Pedidos e Pagamentos

API REST desenvolvida para o [desafio técnico Back-end Júnior], com o objetivo de gerenciar produtos, pedidos e transações de pagamento utilizando o Stripe em ambiente de testes (Sandbox).

## Tecnologias

Node.js, TypeScript, Express, PostgreSQL, Prisma ORM, Zod, Stripe SDK, Swagger/OpenAPI, Helmet e dotenv.

## Arquitetura

O projeto utiliza uma arquitetura em camadas, com separação de responsabilidades entre rotas, controllers, services, repositories e integração externa.

```text
Routes → Controllers → Services → Repositories → Prisma → PostgreSQL
                           └─ StripeGetway → Stripe
```

A validação dos dados é realizada com Zod e os erros são tratados por um middleware global.

## Instalação e execução

**Pré-requisitos:** Node.js (LTS compatível com as dependências), npm, Git, PostgreSQL em execução e uma chave de testes do Stripe.

```bash
git clone https://github.com/bbruno110/Gerenciamento-de-pedidos-e-pagamentos.git
cd Gerenciamento-de-pedidos-e-pagamentos
npm ci
```

Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:

```env
PORT=3000
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/gerenciamento_pagamentos?schema=public"
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY
```

Ajuste a conexão conforme seu PostgreSQL e informe uma chave secreta de testes do Stripe. Não versione o `.env`.

Prepare o banco e inicie a aplicação:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

As migrations criam a estrutura do banco (produtos, pedidos, itens, pagamentos e histórico). Se necessário, crie o banco previamente quando o usuário não tiver permissão para criá-lo.

Para executar a versão compilada, encerre o servidor de desenvolvimento e utilize:

```bash
npm run build
npm start
```

## Documentação da API

Swagger UI: [http://localhost:3000/docs](http://localhost:3000/docs).

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/health` | Verificar disponibilidade da API |
| POST | `/products` | Cadastrar produto |
| GET | `/products` | Listar produtos |
| POST | `/orders` | Criar pedido |
| GET | `/orders` | Listar pedidos |
| GET | `/orders/:id` | Consultar pedido |
| POST | `/orders/:id/payments` | Processar pagamento |
| GET | `/payments/:id` | Consultar pagamento e histórico |

## Fluxo de pagamento

1. O cliente cria um pedido com os produtos e suas quantidades.
2. A API calcula o valor total com base nos preços cadastrados, utilizando valores em centavos.
3. A tentativa de pagamento é registrada no banco com status `PROCESSING` antes da chamada ao Stripe.
4. O resultado da integração é persistido juntamente com o histórico de estados. Se aprovado, o pedido é atualizado para `PAID`.

O endpoint de pagamento exige o cabeçalho `Idempotency-Key`. A repetição da mesma chave com os mesmos dados retorna a transação existente, e novas cobranças são bloqueadas para pedidos pagos ou com tentativas ativas ou indeterminadas.

## Testes

Os endpoints foram testados manualmente pelo Insomnia, e a integração foi validada no Stripe Sandbox. Também é possível executar as requisições pelo Swagger UI.

Para testar o fluxo, cadastre um produto, crie um pedido e envie um `POST /orders/:id/payments` com uma chave de idempotência única no cabeçalho e o seguinte corpo:

```json
{
  "paymentMethodId": "pm_card_visa"
}
```

Métodos de teste disponíveis:

| Método | Resultado esperado |
| --- | --- |
| `pm_card_visa` | Aprovado |
| `pm_card_visa_chargeDeclined` | Recusado |
| `pm_card_visa_chargeDeclinedInsufficientFunds` | Saldo insuficiente |

Consulte o resultado em `GET /payments/:id` utilizando o ID local do pagamento. Para testar uma nova tentativa, utilize um pedido ainda não pago e uma nova chave de idempotência.

## Limitações

A aplicação é destinada ao ambiente de testes e à execução local. Não possui autenticação, webhooks, estornos, testes automatizados ou reconciliação automática com o Stripe. A consulta de pagamentos utiliza os dados persistidos no banco local; tentativas com resultado indeterminado bloqueiam novas cobranças até que a situação seja esclarecida.

## Utilização de inteligência artificial

O ChatGPT foi utilizado como ferramenta de apoio na elaboração da documentação, na resolução de alguns problemas encontrados durante o desenvolvimento, sugestões de código e alternativas para determinadas regras de negócio, como validação, tratamento de erros e idempotência.
