"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheService = exports.CacheService = void 0;
const redis_1 = require("redis");
const config_service_1 = require("../../config/config.service");
class CacheService {
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({
            url: config_service_1.REDIS_URI
        });
        this.connect();
    }
    async connect() {
        try {
            await this.client.connect();
            console.log("Redis connected");
        }
        catch (error) {
            console.log("Redis connection failed", error);
        }
    }
    async set({ key, value, ttl = undefined }) {
        if (typeof value !== "string") {
            value = JSON.stringify(value);
        }
        return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
    }
    async get({ key }) {
        let data = await this.client.get(key);
        let result;
        try {
            result = JSON.parse(data);
        }
        catch {
            result = data;
        }
        return result;
    }
    async ttl({ key }) {
        return await this.client.ttl(key);
    }
    async exists({ key }) {
        return await this.client.exists(key);
    }
    async del({ keys }) {
        return await this.client.del(keys);
    }
    async keys({ prefix }) {
        return await this.client.keys(`${prefix}*`);
    }
    async incr({ key }) {
        return await this.client.incr(key);
    }
}
exports.CacheService = CacheService;
exports.cacheService = new CacheService();
