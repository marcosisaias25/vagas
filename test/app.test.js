process.env.DB_PATH = ':memory:';
// Para testar com Postgres: TEST_DATABASE_URL=postgres://... npm test (usa um banco vazio).
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || '';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../app');
const { seedSeVazio } = require('../seed');

let server, base;
before(async () => {
  await seedSeVazio();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await require('../db').fechar(); });

const form = (dados) => ({ method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(dados) });
const valida = { titulo: 'Analista de Testes', empresa: 'ACME <b>', regiao: 'Setor Sul', modalidade: 'Remoto', contrato: 'CLT', descricao: 'Descrição longa o suficiente para passar na validação.', contato_email: 'rh@acme.example.com' };

test('lista mostra vagas de exemplo', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /UDI Empregos/);
  assert.match(html, /Operador\(a\) de Atendimento/);
  assert.match(html, /6 vagas abertas/);
});

test('filtros funcionam', async () => {
  const html = await (await fetch(base + '/?modalidade=H%C3%ADbrido')).text();
  assert.match(html, /2 vagas encontradas/);
  assert.match(html, /Front-end/);
  const regiao = await (await fetch(base + '/?regiao=Setor+Leste')).text();
  assert.match(regiao, /1 vaga encontrada/);
  assert.match(regiao, /Auxiliar Administrativo/);
  const busca = await (await fetch(base + '/?busca=log%C3%ADstica')).text();
  assert.match(busca, /Auxiliar de Logística/);
  assert.doesNotMatch(busca, /Operador/);
});

test('detalhes da vaga e 404', async () => {
  const html = await (await fetch(base + '/vagas/1')).text();
  assert.match(html, /Como se candidatar/);
  assert.strictEqual((await fetch(base + '/vagas/9999')).status, 404);
  assert.strictEqual((await fetch(base + '/vagas/abc')).status, 404);
});

test('anunciar vaga válida redireciona para a vaga, com HTML escapado', async () => {
  const r = await fetch(base + '/anunciar', form(valida));
  assert.strictEqual(r.status, 303);
  const local = r.headers.get('location');
  assert.match(local, /^\/vagas\/\d+\?publicada=1$/);
  const html = await (await fetch(base + local)).text();
  assert.match(html, /Vaga publicada com sucesso/);
  assert.match(html, /ACME &lt;b&gt;/);
});

test('anúncio inválido mostra erros', async () => {
  const r = await fetch(base + '/anunciar', form({ ...valida, regiao: 'Natal', descricao: 'curta', contato_email: '', contato_link: 'javascript:alert(1)' }));
  assert.strictEqual(r.status, 422);
  const html = await r.text();
  assert.match(html, /pelo menos 30 caracteres/);
  assert.match(html, /http:\/\/ ou https:\/\//);
  assert.match(html, /Escolha a região de Uberlândia/);
});
