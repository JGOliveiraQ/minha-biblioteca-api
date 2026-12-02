require('dotenv').config();

const app = require('./app');
const { connectDatabase, disconnectDatabase } = require('./config/db');

const PORT = Number(process.env.PORT) || 3333;

async function bootstrap() {
  try {
    await connectDatabase(process.env.MONGODB_URI);

    const server = app.listen(PORT, () => {
      console.log(`[api] Minha Biblioteca rodando em http://localhost:${PORT}`);
    });

    async function shutdown(signal) {
      console.log(`\n[api] recebido ${signal}, encerrando...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    }

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[api] não foi possível iniciar o servidor:', error.message);
    process.exit(1);
  }
}

bootstrap();
