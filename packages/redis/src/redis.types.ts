export interface RedisConnectionOptions {
  url: string;
  connectTimeoutMs?: number;
  onError: (error: Error) => void;
}
