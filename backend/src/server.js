const { env } = require('./config/env');
const app = require('./app');
const { prisma } = require('./config/db');

const PORT = parseInt(env.PORT, 10);

const server = app.listen(PORT, () => {
  console.log('══════════════════════════════════════════');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${env.NODE_ENV}`);
  console.log(`🔗 http://localhost:${PORT}/api/health`);
  console.log('══════════════════════════════════════════');
});

const gracefulShutdown = async (signal) => {
  console.log(`\n⚡ ${signal} received. Shutting down gracefully...`);

  server.close(() => {
    console.log('✅ HTTP server closed');
  });

  await prisma.$disconnect();
  console.log('✅ Database connection closed');

  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  gracefulShutdown('UNHANDLED_REJECTION');
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
