import Redis from 'ioredis';
const client = new Redis({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT || 6379)
});
export async function setJSON(key: string, value: any, ttl?: number){
  await client.set(key, JSON.stringify(value));
  if (ttl) await client.expire(key, ttl);
}
export async function getJSON<T>(key: string): Promise<T | null> {
  const v = await client.get(key);
  if (!v) return null;
  try { return JSON.parse(v) as T; } catch { return null; }
}
export { client as redisClient };
