import { createClient, RedisClientType } from "redis";
import { REDIS_URI } from "../../config/config.service";

export class CacheService {
  private readonly client: RedisClientType;

  constructor() {
    this.client = createClient({
      url: REDIS_URI,
      socket: {
        connectTimeout: 3000,
        reconnectStrategy: (retries) => (retries >= 2 ? false : 500)
      }
    });
    this.client.on("error", () => {
      // Handled gracefully in connect() / callers
    });
    this.connect();
  }

  async connect() {
    try {
      await this.client.connect();
      console.log("Redis connected");
    } catch (error) {
      console.log("Redis connection failed", error);
    }
  }

  async set({ key, value, ttl = undefined }: { key: string; value: any; ttl?: number }): Promise<string | null> {
    if (!this.client.isReady) return null;
    if (typeof value !== "string") {
      value = JSON.stringify(value);
    }
    return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
  }

  async get({ key }: { key: string }) {
    if (!this.client.isReady) return null;
    const data: string | null = await this.client.get(key);
    if (data === null) return null;
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  async ttl({ key }: { key: string }): Promise<number> {
    if (!this.client.isReady) return 0;
    return await this.client.ttl(key);
  }

  async exists({ key }: { key: string }): Promise<number> {
    if (!this.client.isReady) return 0;
    return await this.client.exists(key);
  }

  async del({ keys }: { keys: string[] }): Promise<number> {
    if (!this.client.isReady || !keys.length) return 0;
    return await this.client.del(keys);
  }

  async keys({ prefix }: { prefix: string }): Promise<string[]> {
    if (!this.client.isReady) return [];
    return await this.client.keys(`${prefix}*`);
  }

  async incr({ key }: { key: string }): Promise<number> {
    if (!this.client.isReady) return 1;
    return await this.client.incr(key);
  }
}

export const cacheService = new CacheService();
