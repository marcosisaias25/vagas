const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'vagas.db');
if (DB_PATH !== ':memory:') fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS vagas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    empresa TEXT NOT NULL,
    cidade TEXT NOT NULL,
    estado TEXT NOT NULL,
    modalidade TEXT NOT NULL,
    contrato TEXT NOT NULL,
    salario TEXT,
    descricao TEXT NOT NULL,
    requisitos TEXT,
    beneficios TEXT,
    contato_email TEXT,
    contato_link TEXT,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const MODALIDADES = ['Presencial', 'Remoto', 'Híbrido'];
const CONTRATOS = ['CLT', 'PJ', 'Estágio', 'Temporário', 'Freelancer'];
const ESTADOS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

function listarVagas({ busca = '', modalidade = '', contrato = '', estado = '' } = {}) {
  const where = [];
  const params = {};
  if (busca) {
    where.push('(titulo LIKE :busca OR empresa LIKE :busca OR descricao LIKE :busca OR cidade LIKE :busca)');
    params.busca = `%${busca}%`;
  }
  if (modalidade) { where.push('modalidade = :modalidade'); params.modalidade = modalidade; }
  if (contrato) { where.push('contrato = :contrato'); params.contrato = contrato; }
  if (estado) { where.push('estado = :estado'); params.estado = estado; }
  const sql = `SELECT * FROM vagas ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY criado_em DESC, id DESC`;
  return db.prepare(sql).all(params);
}

function buscarVaga(id) {
  return db.prepare('SELECT * FROM vagas WHERE id = ?').get(id);
}

function criarVaga(v) {
  const r = db.prepare(`
    INSERT INTO vagas (titulo, empresa, cidade, estado, modalidade, contrato, salario, descricao, requisitos, beneficios, contato_email, contato_link)
    VALUES (:titulo, :empresa, :cidade, :estado, :modalidade, :contrato, :salario, :descricao, :requisitos, :beneficios, :contato_email, :contato_link)
  `).run(v);
  return Number(r.lastInsertRowid);
}

function contarVagas() {
  return db.prepare('SELECT COUNT(*) AS n FROM vagas').get().n;
}

module.exports = { db, listarVagas, buscarVaga, criarVaga, contarVagas, MODALIDADES, CONTRATOS, ESTADOS };
