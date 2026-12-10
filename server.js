const app = require('./app');
const { seedSeVazio } = require('./seed');

if (process.env.SEED !== '0') seedSeVazio();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`UDI Empregos rodando em http://localhost:${PORT}`));
