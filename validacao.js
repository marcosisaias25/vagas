const { MODALIDADES, CONTRATOS, ESTADOS } = require('./db');

const LIMITES = {
  titulo: 120, empresa: 120, cidade: 80, salario: 80,
  descricao: 5000, requisitos: 3000, beneficios: 3000,
  contato_email: 200, contato_link: 500,
};

function limpar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarVaga(body) {
  const v = {};
  for (const campo of ['titulo','empresa','cidade','estado','modalidade','contrato','salario','descricao','requisitos','beneficios','contato_email','contato_link']) {
    v[campo] = limpar(body[campo]);
  }
  const erros = {};

  if (!v.titulo) erros.titulo = 'Informe o título da vaga.';
  if (!v.empresa) erros.empresa = 'Informe o nome da empresa.';
  if (!v.cidade) erros.cidade = 'Informe a cidade.';
  if (!ESTADOS.includes(v.estado)) erros.estado = 'Escolha o estado.';
  if (!MODALIDADES.includes(v.modalidade)) erros.modalidade = 'Escolha a modalidade.';
  if (!CONTRATOS.includes(v.contrato)) erros.contrato = 'Escolha o tipo de contrato.';
  if (v.descricao.length < 30) erros.descricao = 'Descreva a vaga com pelo menos 30 caracteres.';

  if (v.contato_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.contato_email)) {
    erros.contato_email = 'E-mail inválido.';
  }
  if (v.contato_link) {
    let ok = false;
    try { ok = ['http:', 'https:'].includes(new URL(v.contato_link).protocol); } catch {}
    if (!ok) erros.contato_link = 'O link deve começar com http:// ou https://';
  }
  if (!v.contato_email && !v.contato_link && !erros.contato_email && !erros.contato_link) {
    erros.contato_email = 'Informe um e-mail ou link para os candidatos se inscreverem.';
  }

  for (const [campo, max] of Object.entries(LIMITES)) {
    if (v[campo].length > max && !erros[campo]) erros[campo] = `Máximo de ${max} caracteres.`;
  }

  for (const campo of ['salario','requisitos','beneficios','contato_email','contato_link']) {
    if (!v[campo]) v[campo] = null;
  }

  return { vaga: v, erros, valido: Object.keys(erros).length === 0 };
}

module.exports = { validarVaga };
