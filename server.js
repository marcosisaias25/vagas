const app = require('./app');
const { seedSeVazio } = require('./seed');
const { USA_POSTGRES } = require('./db');

async function iniciar() {
  // Vagas de exemplo só no ambiente local (SQLite), a menos que SEED=1.
  const seed = process.env.SEED ? process.env.SEED === '1' : !USA_POSTGRES;
  if (seed) await seedSeVazio();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`UDI Empregos rodando na porta ${PORT} (banco: ${USA_POSTGRES ? 'Postgres' : 'SQLite'})`));
}

iniciar().catch((err) => {
  console.error(err);
  process.exit(1);
});
