const { criarVaga, contarVagas } = require('./db');

// Vagas de exemplo (empresas e contatos fictícios) para o site não começar vazio.
const exemplos = [
  { titulo: 'Operador(a) de Atendimento', empresa: 'Central Cerrado Atendimento', regiao: 'Setor Central', modalidade: 'Presencial', contrato: 'CLT', salario: 'R$ 1.750 + benefícios', dias: 0,
    descricao: 'Atendimento receptivo por telefone e chat: tirar dúvidas de clientes, registrar chamados e garantir uma boa experiência do começo ao fim.',
    requisitos: 'Ensino médio completo\nBoa comunicação verbal e escrita\nNoções básicas de informática', beneficios: 'Vale-transporte\nVale-refeição\nPlano de saúde após 90 dias', contato_email: 'rh@centralcerrado.example.com', contato_link: null },
  { titulo: 'Auxiliar de Logística', empresa: 'Rota Triângulo Distribuidora', regiao: 'Setor Norte', modalidade: 'Presencial', contrato: 'CLT', salario: 'R$ 1.900', dias: 1,
    descricao: 'Separação e conferência de pedidos, organização do estoque e apoio no carregamento de caminhões no centro de distribuição.',
    requisitos: 'Ensino fundamental completo\nDisponibilidade para turno da tarde\nExperiência com estoque é um diferencial', beneficios: 'Vale-alimentação\nTransporte fretado\nSeguro de vida', contato_email: 'vagas@rotatriangulo.example.com', contato_link: null },
  { titulo: 'Desenvolvedor(a) Front-end Pleno', empresa: 'Ipê Tech', regiao: 'Setor Sul', modalidade: 'Híbrido', contrato: 'PJ', salario: 'R$ 8.000 a R$ 11.000', dias: 2,
    descricao: 'Construção de interfaces web modernas e acessíveis junto ao time de produto, da definição à entrega. Dois dias por semana no escritório.',
    requisitos: 'Experiência com React e TypeScript\nHTML e CSS semânticos\nVivência com testes automatizados', beneficios: 'Horário flexível\nAuxílio home office\nDay off no aniversário', contato_email: null, contato_link: 'https://ipetech.example.com/carreiras' },
  { titulo: 'Auxiliar Administrativo', empresa: 'Grupo Buritis', regiao: 'Setor Leste', modalidade: 'Presencial', contrato: 'CLT', salario: 'R$ 2.200', dias: 3,
    descricao: 'Apoio às rotinas administrativas: organização de documentos, controle de planilhas, atendimento a fornecedores e suporte ao financeiro.',
    requisitos: 'Ensino médio completo\nPacote Office intermediário', beneficios: 'Vale-alimentação\nSeguro de vida', contato_email: 'rh@grupoburitis.example.com', contato_link: null },
  { titulo: 'Estágio em Marketing Digital', empresa: 'Agência Sabiá', regiao: 'Setor Oeste', modalidade: 'Híbrido', contrato: 'Estágio', salario: 'Bolsa de R$ 1.200', dias: 5,
    descricao: 'Apoio na criação de conteúdo para redes sociais, acompanhamento de métricas de campanhas e produção de relatórios para clientes.',
    requisitos: 'Cursando Marketing, Publicidade ou Comunicação\nInteresse por redes sociais', beneficios: 'Auxílio transporte\nRecesso remunerado', contato_email: 'estagio@agenciasabia.example.com', contato_link: null },
  { titulo: 'Jovem Aprendiz – Administrativo', empresa: 'Supermercados Veredas', regiao: 'Várias regiões', modalidade: 'Presencial', contrato: 'Jovem Aprendiz', salario: null, dias: 8,
    descricao: 'Programa de aprendizagem com atividades no administrativo das lojas e curso teórico. Vagas para lojas em diferentes bairros da cidade.',
    requisitos: 'Ter entre 14 e 22 anos\nEstar estudando', beneficios: 'Vale-transporte\nAlimentação no local', contato_email: 'aprendiz@veredas.example.com', contato_link: null },
];

async function seedSeVazio() {
  if ((await contarVagas()) > 0) return 0;
  // Insere da mais antiga para a mais nova, com datas recentes.
  for (const { dias, ...v } of [...exemplos].reverse()) {
    const d = new Date(Date.now() - dias * 86400000 - 3600000);
    await criarVaga({ ...v, criado_em: d.toISOString().slice(0, 19).replace('T', ' ') });
  }
  return exemplos.length;
}

if (require.main === module) {
  seedSeVazio()
    .then((n) => console.log(`${n} vagas de exemplo inseridas.`))
    .finally(() => require('./db').fechar());
}

module.exports = { seedSeVazio };
