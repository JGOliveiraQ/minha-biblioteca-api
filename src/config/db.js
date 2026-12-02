const mongoose = require('mongoose');

/**
 * Abre a conexão com o MongoDB usando a URI informada.
 * Lança o erro para que o processo principal decida o que fazer.
 */
async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('A variável de ambiente MONGODB_URI não foi definida.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log(`[mongo] conectado em ${mongoose.connection.host}/${mongoose.connection.name}`);
  });

  mongoose.connection.on('error', (error) => {
    console.error('[mongo] erro na conexão:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[mongo] conexão encerrada.');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

async function disconnectDatabase() {
  await mongoose.connection.close();
}

module.exports = { connectDatabase, disconnectDatabase };
