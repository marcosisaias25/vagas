const express = require('express');
const path = require('node:path');
const { listarVagas, buscarVaga, criarVaga, MODALIDADES, CONTRATOS, ESTADOS } = require('./db');
const { validarVaga } = require('./validacao');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.locals.opcoes = { MODALIDADES, CONTRATOS, ESTADOS };
app.locals.dataBR = (s) => {
  const d = new Date(s.replace(' ', 'T') + 'Z');
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
};
app.locals.linhas = (s) => (s || '').split('\n').map((l) => l.trim()).filter(Boolean);

app.get('/', (req, res) => {
  const filtros = {
    busca: String(req.query.busca || '').trim().slice(0, 100),
    modalidade: MODALIDADES.includes(req.query.modalidade) ? req.query.modalidade : '',
    contrato: CONTRATOS.includes(req.query.contrato) ? req.query.contrato : '',
    estado: ESTADOS.includes(req.query.estado) ? req.query.estado : '',
  };
  res.render('index', { titulo: 'Vagas de emprego', vagas: listarVagas(filtros), filtros });
});

app.get('/vagas/:id', (req, res, next) => {
  const id = Number(req.params.id);
  const vaga = Number.isInteger(id) ? buscarVaga(id) : null;
  if (!vaga) return next();
  res.render('vaga', { titulo: `${vaga.titulo} – ${vaga.empresa}`, vaga, publicada: req.query.publicada === '1' });
});

app.get('/anunciar', (req, res) => {
  res.render('anunciar', { titulo: 'Anunciar vaga', vaga: {}, erros: {} });
});

app.post('/anunciar', (req, res) => {
  const { vaga, erros, valido } = validarVaga(req.body);
  if (!valido) {
    return res.status(422).render('anunciar', { titulo: 'Anunciar vaga', vaga, erros });
  }
  const id = criarVaga(vaga);
  res.redirect(303, `/vagas/${id}?publicada=1`);
});

app.use((req, res) => {
  res.status(404).render('404', { titulo: 'Página não encontrada' });
});

module.exports = app;
