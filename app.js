const express = require('express');
const path = require('node:path');
const { listarVagas, buscarVaga, criarVaga, CIDADE, REGIOES, MODALIDADES, CONTRATOS } = require('./db');
const { validarVaga } = require('./validacao');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
// Atrás do proxy da hospedagem, para os links de compartilhamento saírem com https.
app.set('trust proxy', 1);
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const SITE = 'UDI Empregos';
app.locals.SITE = SITE;
app.locals.CIDADE = CIDADE;
app.locals.opcoes = { REGIOES, MODALIDADES, CONTRATOS };

// SQLite devolve texto em UTC ("2026-12-10 01:00:00"); Postgres devolve Date.
const paraData = (s) => (s instanceof Date ? s : new Date(String(s).replace(' ', 'T') + 'Z'));
app.locals.dataBR = (s) => paraData(s).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
app.locals.tempoAtras = (s) => {
  const horas = (Date.now() - paraData(s)) / 3600000;
  if (horas < 1) return 'agora há pouco';
  if (horas < 24) return `há ${Math.floor(horas)} h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return 'ontem';
  if (dias < 30) return `há ${dias} dias`;
  return `em ${app.locals.dataBR(s)}`;
};
app.locals.ehNova = (s) => Date.now() - paraData(s) < 3 * 86400000;
app.locals.linhas = (s) => (s || '').split('\n').map((l) => l.trim()).filter(Boolean);
app.locals.iniciais = (nome) => nome.split(/\s+/).filter((p) => p.length > 2 || /^[A-Z]/.test(p)).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || nome.slice(0, 2).toUpperCase();
app.locals.corAvatar = (nome) => {
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ['azul', 'verde', 'amarelo', 'ceu'][h % 4];
};

app.use((req, res, next) => {
  res.locals.urlAtual = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  next();
});

app.get('/saude', (req, res) => res.json({ ok: true }));

app.get('/', async (req, res) => {
  const filtros = {
    busca: String(req.query.busca || '').trim().slice(0, 100),
    regiao: REGIOES.includes(req.query.regiao) ? req.query.regiao : '',
    modalidade: MODALIDADES.includes(req.query.modalidade) ? req.query.modalidade : '',
    contrato: CONTRATOS.includes(req.query.contrato) ? req.query.contrato : '',
  };
  const filtrando = Object.values(filtros).some(Boolean);
  res.render('index', { titulo: `Vagas de emprego em Uberlândia | ${SITE}`, vagas: await listarVagas(filtros), filtros, filtrando });
});

app.get('/vagas/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  const vaga = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await buscarVaga(id) : null;
  if (!vaga) return next();
  res.render('vaga', { titulo: `${vaga.titulo} – ${vaga.empresa} | ${SITE}`, vaga, publicada: req.query.publicada === '1' });
});

app.get('/anunciar', (req, res) => {
  res.render('anunciar', { titulo: `Anunciar vaga | ${SITE}`, vaga: {}, erros: {} });
});

app.post('/anunciar', async (req, res) => {
  const { vaga, erros, valido } = validarVaga(req.body);
  if (!valido) {
    return res.status(422).render('anunciar', { titulo: `Anunciar vaga | ${SITE}`, vaga, erros });
  }
  const id = await criarVaga(vaga);
  res.redirect(303, `/vagas/${id}?publicada=1`);
});

app.use((req, res) => {
  res.status(404).render('404', { titulo: `Página não encontrada | ${SITE}` });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Ocorreu um erro. Tente novamente em instantes.');
});

module.exports = app;
