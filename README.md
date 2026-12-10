# UDI Empregos

Site de vagas de emprego de Uberlândia (MG). Por enquanto só publica vagas da cidade, organizadas por região (Setor Central, Norte, Sul, Leste, Oeste, Distritos).

Visual nas cores da bandeira de Uberlândia (azul, verde, branco e amarelo), pensado primeiro para celular.

O site tem:

- **Lista de vagas** (`/`) com busca por texto e filtros de região, modalidade e tipo de contrato.
- **Página de detalhes** (`/vagas/:id`) com descrição, requisitos, benefícios e como se candidatar (e-mail ou link) e botão para compartilhar no WhatsApp.
- **Formulário para empresas** (`/anunciar`) com validação; a vaga aparece no site assim que é enviada.

Feito com Node.js, Express e EJS. Em produção usa Postgres (Neon); localmente usa SQLite (módulo `node:sqlite` embutido no Node).

## Como rodar

Requer Node.js 22.13 ou mais recente.

```bash
npm install
npm start          # http://localhost:3000
```

Na primeira execução o banco (`data/udi-empregos.db`) é criado e recebe 6 vagas de exemplo.
Para não inserir exemplos, rode com `SEED=0 npm start`. Sem `DATABASE_URL`, o site usa SQLite local.

## Colocar no ar (grátis: Render + Neon)

O site roda no plano gratuito do [Render](https://render.com) e guarda as vagas num banco Postgres gratuito do [Neon](https://neon.com).

1. **Banco (Neon):** crie uma conta, clique em **New Project**, escolha a região **AWS US East 2 (Ohio)** e copie a *connection string* (começa com `postgresql://`).
2. **Site (Render):** crie uma conta entrando com o GitHub, clique em **New → Blueprint** e escolha este repositório. O Render lê o arquivo `render.yaml` e pede o valor de `DATABASE_URL`: cole a connection string do Neon e confirme.
3. Em poucos minutos o site fica disponível num endereço como `https://udi-empregos.onrender.com`. Depois dá para ligar um domínio próprio, como udiempregos.com.br.

A tabela de vagas é criada sozinha no primeiro acesso, e o site começa sem vagas (as vagas de exemplo só aparecem no ambiente local). A cada envio para a branch `main`, o Render publica a versão nova.

No plano gratuito o Render "adormece" o site depois de 15 minutos sem visitas, e o primeiro acesso seguinte leva cerca de 1 minuto. Para evitar isso, dá para usar um serviço de monitoramento que acesse `/saude` a cada 10 minutos, ou passar para um plano pago.

### Variáveis de ambiente

| Variável       | Padrão                  | Para que serve                                        |
|----------------|-------------------------|-------------------------------------------------------|
| `PORT`         | `3000`                  | Porta do servidor                                     |
| `DATABASE_URL` | (vazia)                 | Connection string do Postgres. Vazia usa SQLite local |
| `DB_PATH`      | `data/udi-empregos.db`  | Arquivo do SQLite, quando não há `DATABASE_URL`       |
| `SEED`         | `1` local, `0` Postgres | `1` insere vagas de exemplo se o banco estiver vazio  |

## Testes

```bash
npm test                                            # com SQLite em memória
TEST_DATABASE_URL=postgres://... npm test          # com um banco Postgres vazio
```

## Próximos passos

- Pagamento para anúncios (Mercado Pago)
- Login para empresas editarem e removerem suas vagas
- Moderação antes da publicação
