# UDI Empregos

Site de vagas de emprego de Uberlândia (MG). Por enquanto só publica vagas da cidade, organizadas por região (Setor Central, Norte, Sul, Leste, Oeste, Distritos).

Visual nas cores da bandeira de Uberlândia (azul, verde, branco e amarelo), pensado primeiro para celular.

O site tem:

- **Lista de vagas** (`/`) com busca por texto e filtros de região, modalidade e tipo de contrato.
- **Página de detalhes** (`/vagas/:id`) com descrição, requisitos, benefícios e como se candidatar (e-mail ou link) e botão para compartilhar no WhatsApp.
- **Formulário para empresas** (`/anunciar`) com validação; a vaga aparece no site assim que é enviada.

Feito com Node.js, Express, EJS e SQLite (módulo `node:sqlite` embutido no Node, sem dependência nativa).

## Como rodar

Requer Node.js 22.13 ou mais recente.

```bash
npm install
npm start          # http://localhost:3000
```

Na primeira execução o banco (`data/udi-empregos.db`) é criado e recebe 6 vagas de exemplo.
Para não inserir exemplos, rode com `SEED=0 npm start`.

Variáveis de ambiente:

| Variável  | Padrão          | Para que serve                    |
|-----------|-----------------|-----------------------------------|
| `PORT`    | `3000`          | Porta do servidor                 |
| `DB_PATH` | `data/udi-empregos.db` | Caminho do arquivo do banco       |
| `SEED`    | `1`             | `0` desliga as vagas de exemplo   |

## Colocar no ar (Railway)

1. Crie uma conta em https://railway.com e clique em **New Project → Deploy from GitHub repo**, escolhendo este repositório.
2. No serviço criado, adicione um **Volume** com o caminho de montagem `/data` (é onde as vagas ficam salvas).
3. Em **Variables**, crie `DB_PATH` com o valor `/data/udi-empregos.db`.
4. Em **Settings → Networking**, clique em **Generate Domain** para ganhar um endereço público (depois dá para ligar um domínio próprio, como udiempregos.com.br).

A cada novo envio para a branch `main`, o Railway publica a versão nova sozinho. O endereço `/saude` responde `{"ok":true}` e pode ser usado como verificação de saúde.

## Testes

```bash
npm test
```

## Próximos passos

- Pagamento para anúncios (Mercado Pago)
- Login para empresas editarem e removerem suas vagas
- Moderação antes da publicação
