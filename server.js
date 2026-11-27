import 'dotenv/config';
import app from './app.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET должен быть задан и содержать минимум 32 символа.');
  process.exit(1);
}
const PORT = Number(process.env.PORT || 3000);
const server = app.listen(PORT, () => console.log(`AgroMarket API: port ${PORT} (${process.env.NODE_ENV || 'development'})`));

const shutdown = (signal) => {
  console.log(`${signal}: graceful shutdown`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
