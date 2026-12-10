const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'udi-empregos.db');
if (DB_PATH !== ':memory:') fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS vagas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    empresa TEXT NOT NULL,
    regiao TEXT NOT NULL,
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

// Por enquanto o site atende só Uberlândia; as vagas são filtradas por região da cidade.
const CIDADE = 'Uberlândia - MG';
const REGIOES = ['Setor Central', 'Setor Norte', 'Setor Sul', 'Setor Leste', 'Setor Oeste', 'Distritos', 'Várias regiões'];
const MODALIDADES = ['Presencial', 'Híbrido', 'Remoto'];
const CONTRATOS = ['CLT', 'PJ', 'Estágio', 'Temporário', 'Jovem Aprendiz', 'Freelancer'];

function listarVagas({ busca = '', regiao = '', modalidade = '', contrato = '' } = {}) {
  const where = [];
  const params = {};
  if (busca) {
    where.push('(titulo LIKE :busca OR empresa LIKE :busca OR descricao LIKE :busca OR regiao LIKE :busca)');
    params.busca = `%${busca}%`;
  }
  if (regiao) { where.push('regiao = :regiao'); params.regiao = regiao; }
  if (modalidade) { where.push('modalidade = :modalidade'); params.modalidade = modalidade; }
  if (contrato) { where.push('contrato = :contrato'); params.contrato = contrato; }
  const sql = `SELECT * FROM vagas ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY criado_em DESC, id DESC`;
  return db.prepare(sql).all(params);
}

function buscarVaga(id) {
  return db.prepare('SELECT * FROM vagas WHERE id = ?').get(id);
}

function criarVaga(v) {
  const r = db.prepare(`
    INSERT INTO vagas (titulo, empresa, regiao, modalidade, contrato, salario, descricao, requisitos, beneficios, contato_email, contato_link, criado_em)
    VALUES (:titulo, :empresa, :regiao, :modalidade, :contrato, :salario, :descricao, :requisitos, :beneficios, :contato_email, :contato_link, COALESCE(:criado_em, datetime('now')))
  `).run({ criado_em: null, ...v });
  return Number(r.lastInsertRowid);
}

function contarVagas() {
  return db.prepare('SELECT COUNT(*) AS n FROM vagas').get().n;
}

module.exports = { db, listarVagas, buscarVaga, criarVaga, contarVagas, CIDADE, REGIOES, MODALIDADES, CONTRATOS };
