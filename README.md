# Vagas – site de divulgação de vagas de emprego

Primeira versão do site, com:

- **Lista de vagas** (`/`) com busca por texto e filtros de modalidade, tipo de contrato e estado.
- **Página de detalhes** (`/vagas/:id`) com descrição, requisitos, benefícios e como se candidatar (e-mail ou link).
- **Formulário para empresas** (`/anunciar`) com validação; a vaga aparece no site assim que é enviada.

Feito com Node.js, Express, EJS e SQLite (módulo `node:sqlite` embutido no Node, sem dependência nativa).

## Como rodar

Requer Node.js 22.13 ou mais recente.

```bash
npm install
npm start          # http://localhost:3000
```

Na primeira execução o banco (`data/vagas.db`) é criado e recebe 4 vagas de exemplo.
Para não inserir exemplos, rode com `SEED=0 npm start`.

Variáveis de ambiente:

| Variável  | Padrão          | Para que serve                    |
|-----------|-----------------|-----------------------------------|
| `PORT`    | `3000`          | Porta do servidor                 |
| `DB_PATH` | `data/vagas.db` | Caminho do arquivo do banco       |
| `SEED`    | `1`             | `0` desliga as vagas de exemplo   |

## Testes

```bash
npm test
```

## Próximos passos

- Pagamento para anúncios (Mercado Pago)
- Login para empresas editarem e removerem suas vagas
- Moderação antes da publicação
