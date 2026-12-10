// Banco de dados: usa Postgres (ex.: Neon) quando DATABASE_URL está definida;
// caso contrário, usa um arquivo SQLite local, prático para desenvolvimento e testes.
const path = require('node:path');
const fs = require('node:fs');

// Por enquanto o site atende só Uberlândia; as vagas são filtradas por região da cidade.
const CIDADE = 'Uberlândia - MG';
const REGIOES = ['Setor Central', 'Setor Norte', 'Setor Sul', 'Setor Leste', 'Setor Oeste', 'Distritos', 'Várias regiões'];
const MODALIDADES = ['Presencial', 'Híbrido', 'Remoto'];
const CONTRATOS = ['CLT', 'PJ', 'Estágio', 'Temporário', 'Jovem Aprendiz', 'Freelancer'];

const CAMPOS = ['titulo', 'empresa', 'regiao', 'modalidade', 'contrato', 'salario', 'descricao', 'requisitos', 'beneficios', 'contato_email', 'contato_link'];
const USA_POSTGRES = Boolean(process.env.DATABASE_URL);

// Monta o WHERE com placeholders "?" (convertidos para $1, $2... no Postgres).
function montarFiltro({ busca = '', regiao = '', modalidade = '', contrato = '' }) {
  const where = [];
  const params = [];
  if (busca) {
    const like = USA_POSTGRES ? 'ILIKE' : 'LIKE';
    where.push(`(titulo ${like} ? OR empresa ${like} ? OR descricao ${like} ? OR regiao ${like} ?)`);
    params.push(...Array(4).fill(`%${busca}%`));
  }
  if (regiao) { where.push('regiao = ?'); params.push(regiao); }
  if (modalidade) { where.push('modalidade = ?'); params.push(modalidade); }
  if (contrato) { where.push('contrato = ?'); params.push(contrato); }
  return { where: where.length ? 'WHERE ' + where.join(' AND ') : '', params };
}

function numerar(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

let driver;

if (USA_POSTGRES) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  let pronto;
  const iniciar = () => (pronto ??= pool.query(`
    CREATE TABLE IF NOT EXISTS vagas (
      id SERIAL PRIMARY KEY,
      titulo TEXT NOT NULL, empresa TEXT NOT NULL, regiao TEXT NOT NULL,
      modalidade TEXT NOT NULL, contrato TEXT NOT NULL, salario TEXT,
      descricao TEXT NOT NULL, requisitos TEXT, beneficios TEXT,
      contato_email TEXT, contato_link TEXT,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    )`));
  const q = async (sql, params = []) => {
    await iniciar();
    return (await pool.query(numerar(sql), params)).rows;
  };
  driver = {
    all: q,
    get: async (sql, params) => (await q(sql, params))[0],
    insert: async (sql, params) => (await q(sql + ' RETURNING id', params))[0].id,
    agora: 'now()',
    fechar: () => pool.end(),
  };
} else {
  const { DatabaseSync } = require('node:sqlite');
  const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'udi-empregos.db');
  if (DB_PATH !== ':memory:') fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS vagas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL, empresa TEXT NOT NULL, regiao TEXT NOT NULL,
      modalidade TEXT NOT NULL, contrato TEXT NOT NULL, salario TEXT,
      descricao TEXT NOT NULL, requisitos TEXT, beneficios TEXT,
      contato_email TEXT, contato_link TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
  driver = {
    all: async (sql, params = []) => db.prepare(sql).all(...params),
    get: async (sql, params = []) => db.prepare(sql).get(...params),
    insert: async (sql, params) => Number(db.prepare(sql).run(...params).lastInsertRowid),
    agora: "datetime('now')",
    fechar: async () => db.close(),
  };
}

async function listarVagas(filtros = {}) {
  const { where, params } = montarFiltro(filtros);
  return driver.all(`SELECT * FROM vagas ${where} ORDER BY criado_em DESC, id DESC`, params);
}

async function buscarVaga(id) {
  return driver.get('SELECT * FROM vagas WHERE id = ?', [id]);
}

async function criarVaga(v) {
  const valores = CAMPOS.map((c) => v[c] ?? null);
  return driver.insert(
    `INSERT INTO vagas (${CAMPOS.join(', ')}, criado_em) VALUES (${CAMPOS.map(() => '?').join(', ')}, COALESCE(?, ${driver.agora}))`,
    [...valores, v.criado_em ?? null],
  );
}

async function contarVagas() {
  return Number((await driver.get('SELECT COUNT(*) AS n FROM vagas')).n);
}

module.exports = {
  listarVagas, buscarVaga, criarVaga, contarVagas,
  fechar: () => driver.fechar(),
  USA_POSTGRES, CIDADE, REGIOES, MODALIDADES, CONTRATOS,
};
