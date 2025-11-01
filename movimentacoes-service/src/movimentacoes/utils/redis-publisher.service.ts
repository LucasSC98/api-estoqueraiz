import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { createClient, RedisClientType } from "redis";

@Injectable()
export class RedisPublisher implements OnModuleDestroy {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      socket: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT) || 6379,
      },
    });

    this.client
      .connect()
      .then(() => console.log("✅ Redis Publisher conectado"))
      .catch((err) =>
        console.error("❌ Erro ao conectar Redis Publisher:", err)
      );
  }

  async publicarEvento(canal: string, mensagem: any) {
    try {
      await this.client.publish(canal, JSON.stringify(mensagem));
      console.log(`📤 EVENTO PUBLICADO no canal "${canal}":`, mensagem);
    } catch (error) {
      console.error("❌ Erro ao publicar evento:", error);
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}
