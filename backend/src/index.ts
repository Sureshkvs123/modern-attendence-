import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDb } from './db/database.js';
import { closeAllSseClients } from './lib/liveEvents.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`WorkTrack API listening on http://localhost:${env.port}`);
  console.log(`Database: SQLite (${env.databasePath})`);
  console.log(`CORS allowed origins: ${env.corsOrigins.join(', ')}`);
});

function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down WorkTrack API...`);
  closeAllSseClients();
  const forceTimer = setTimeout(() => {
    closeDb();
    process.exit(0);
  }, 2500);
  forceTimer.unref();

  server.close(() => {
    clearTimeout(forceTimer);
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
