import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Inject,
} from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { createClient, RedisClientType } from "redis";

@Injectable()
export class RedisSubscriber implements OnModuleInit, OnModuleDestroy {
  private subscriber: RedisClientType;

  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {
    this.subscriber = createClient({
      socket: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT) || 6379,
      },
    });
  }

  async onModuleInit() {
    try {
      await this.subscriber.connect();
      console.log("✅ Redis Subscriber conectado");

      // 📡 ESCUTAR EVENTOS DE MOVIMENTAÇÕES
      await this.subscriber.subscribe(
        "movimentacoes:criada",
        async (mensagem) => {
          await this.handleMovimentacaoCriada(mensagem);
        }
      );

      console.log(
        '🎧 Redis Subscriber ativo - escutando canal "movimentacoes:criada"'
      );
    } catch (error) {
      console.error("❌ Erro ao conectar Redis Subscriber:", error);
    }
  }

  private async handleMovimentacaoCriada(mensagem: string) {
    try {
      const evento = JSON.parse(mensagem);
      console.log("📥 EVENTO RECEBIDO:", evento);

      // 🗑️ INVALIDAR CACHES DE RELATÓRIOS
      await this.invalidarCaches(evento);
    } catch (error) {
      console.error("❌ Erro ao processar evento:", error);
    }
  }

  private async invalidarCaches(evento: any) {
    try {
      // Invalidar cache de curva ABC
      const cacheKeysCurvaABC = [
        "curva-abc:all:all:all",
        `curva-abc:all:all:${evento.unidade_origem_id || "all"}`,
      ];

      for (const key of cacheKeysCurvaABC) {
        await this.cacheManager.del(key);
      }

      // Invalidar cache de estatísticas
      const cacheKeysEstatisticas = [
        "estatisticas:all",
        `estatisticas:${evento.unidade_origem_id || "all"}`,
      ];

      for (const key of cacheKeysEstatisticas) {
        await this.cacheManager.del(key);
      }

      console.log(
        `🗑️ CACHE INVALIDADO após movimentação do produto ${evento.produto_id}`
      );
    } catch (error) {
      console.error("❌ Erro ao invalidar cache:", error);
    }
  }

  async onModuleDestroy() {
    await this.subscriber.quit();
  }
}
