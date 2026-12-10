const { criarVaga, contarVagas } = require('./db');

const exemplos = [
  { titulo: 'Atendente de Telemarketing', empresa: 'Conecta Atendimento', cidade: 'São Paulo', estado: 'SP', modalidade: 'Presencial', contrato: 'CLT', salario: 'R$ 1.800 + benefícios',
    descricao: 'Buscamos atendentes para atuar no atendimento receptivo, tirando dúvidas de clientes por telefone e chat, registrando chamados e garantindo uma boa experiência.',
    requisitos: 'Ensino médio completo\nBoa comunicação verbal e escrita\nNoções básicas de informática', beneficios: 'Vale-transporte\nVale-refeição\nPlano de saúde', contato_email: 'rh@conecta.example.com', contato_link: null },
  { titulo: 'Desenvolvedor(a) Front-end Pleno', empresa: 'TechNova', cidade: 'Belo Horizonte', estado: 'MG', modalidade: 'Remoto', contrato: 'PJ', salario: 'R$ 8.000 a R$ 11.000',
    descricao: 'Você vai construir interfaces web modernas e acessíveis junto com o time de produto, participando desde a definição até a entrega das funcionalidades.',
    requisitos: 'Experiência com React e TypeScript\nConhecimento de HTML e CSS semânticos\nVivência com testes automatizados', beneficios: 'Horário flexível\nAuxílio home office', contato_email: null, contato_link: 'https://technova.example.com/carreiras' },
  { titulo: 'Auxiliar Administrativo', empresa: 'Grupo Horizonte', cidade: 'Curitiba', estado: 'PR', modalidade: 'Híbrido', contrato: 'CLT', salario: 'R$ 2.200',
    descricao: 'Apoio às rotinas administrativas: organização de documentos, controle de planilhas, atendimento a fornecedores e suporte ao setor financeiro.',
    requisitos: 'Ensino médio completo\nPacote Office intermediário', beneficios: 'Vale-alimentação\nSeguro de vida', contato_email: 'vagas@horizonte.example.com', contato_link: null },
  { titulo: 'Estágio em Marketing Digital', empresa: 'Agência Pulsar', cidade: 'Recife', estado: 'PE', modalidade: 'Híbrido', contrato: 'Estágio', salario: 'Bolsa de R$ 1.200',
    descricao: 'Estágio para apoiar a criação de conteúdo para redes sociais, acompanhamento de métricas de campanhas e produção de relatórios para clientes.',
    requisitos: 'Cursando Marketing, Publicidade ou Comunicação\nInteresse por redes sociais', beneficios: 'Auxílio transporte\nRecesso remunerado', contato_email: 'estagio@pulsar.example.com', contato_link: null },
];

function seedSeVazio() {
  if (contarVagas() > 0) return 0;
  for (const v of exemplos) criarVaga(v);
  return exemplos.length;
}

if (require.main === module) {
  console.log(`${seedSeVazio()} vagas de exemplo inseridas.`);
}

module.exports = { seedSeVazio };
