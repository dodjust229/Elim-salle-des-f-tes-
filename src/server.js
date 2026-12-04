'use strict';

const config = require('./config');
const { createApp } = require('./app');

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[server] ELIM Salle des Fêtes — écoute sur le port ${config.port} (${config.env})`);
});

// Arrêt propre
function shutdown(signal) {
  console.log(`[server] ${signal} reçu, arrêt…`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
