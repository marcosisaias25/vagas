process.env.DB_PATH = ':memory:';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../app');
const { seedSeVazio } = require('../seed');

let server, base;
before(async () => {
  seedSeVazio();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const form = (dados) => ({ method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(dados) });
const valida = { titulo: 'Analista de Testes', empresa: 'ACME <b>', cidade: 'Natal', estado: 'RN', modalidade: 'Remoto', contrato: 'CLT', descricao: 'Descrição longa o suficiente para passar na validação.', contato_email: 'rh@acme.example.com' };

test('lista mostra vagas de exemplo', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /Atendente de Telemarketing/);
  assert.match(html, /4 vagas encontradas/);
});

test('filtros funcionam', async () => {
  const html = await (await fetch(base + '/?modalidade=Remoto')).text();
  assert.match(html, /1 vaga encontrada/);
  assert.match(html, /Front-end/);
  const busca = await (await fetch(base + '/?busca=Curitiba')).text();
  assert.match(busca, /Auxiliar Administrativo/);
  assert.doesNotMatch(busca, /Telemarketing/);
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
  const r = await fetch(base + '/anunciar', form({ ...valida, descricao: 'curta', contato_email: '', contato_link: 'javascript:alert(1)' }));
  assert.strictEqual(r.status, 422);
  const html = await r.text();
  assert.match(html, /pelo menos 30 caracteres/);
  assert.match(html, /http:\/\/ ou https:\/\//);
});
