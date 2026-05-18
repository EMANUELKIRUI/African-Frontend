import { INestApplicationContext } from "@nestjs/common";
import { IoAdapter } from "@nestjs/platform-socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { ServerOptions } from "socket.io";
import { RedisService } from "../redis/redis.service";

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor?: ReturnType<typeof createAdapter>;

  constructor(private readonly app: INestApplicationContext) {
    super(app);
  }

  async connectToRedis() {
    const redis = this.app.get(RedisService).client;
    const pubClient = redis.duplicate({ lazyConnect: true });
    const subClient = redis.duplicate({ lazyConnect: true });
    await Promise.all([pubClient.connect(), subClient.connect()]);
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }

  createIOServer(port: number, options?: ServerOptions) {
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: true,
        credentials: true
      }
    });
    if (this.adapterConstructor) server.adapter(this.adapterConstructor);
    return server;
  }
}
