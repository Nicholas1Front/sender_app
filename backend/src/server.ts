import "dotenv/config";
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./config/prisma.js";
import { redis } from "./config/redis.js";

async function startServer() {
  await prisma.$connect();
  logger.info("PostgreSQL connected");
  await redis.connect();
  logger.info("Redis connected");

  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, { cors: { origin: env.CORS_ORIGIN } });
  io.on("connection", (socket) => {
    logger.info({ socketId: socket.id }, "Socket connected");
    socket.on("disconnect", (reason) => logger.info({ socketId: socket.id, reason }, "Socket disconnected"));
  });

  httpServer.listen(env.PORT, () => logger.info({ port: env.PORT }, "HTTP and Socket.IO server started"));
  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, "Shutdown signal received");
    io.close();
    httpServer.close(async (error) => {
      if (error) logger.error({ err: error }, "HTTP server shutdown failed");
      await Promise.allSettled([prisma.$disconnect(), redis.close()]);
      process.exit(error ? 1 : 0);
    });
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}
startServer().catch(async (error: unknown) => {
  logger.fatal({ err: error }, "Application startup failed");
  await Promise.allSettled([prisma.$disconnect()]);
  if (redis.isOpen) redis.destroy();
  process.exit(1);
});