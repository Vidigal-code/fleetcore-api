import type { DataSourceOptions } from 'typeorm';

export interface AppConfig {
  readonly name: string;
  readonly port: number;
  readonly globalPrefix?: string;
}

export interface RedisConfig {
  readonly host: string;
  readonly port: number;
  readonly ttlSeconds: number;
  readonly lockTtlSeconds: number;
}

export interface RateLimitConfig {
  readonly enabled: boolean;
  readonly windowSeconds: number;
  readonly maxRequests: number;
  readonly authWindowSeconds: number;
  readonly authMaxRequests: number;
}

export interface AuthConfig {
  readonly adminNickname: string;
  readonly adminEmail: string;
  readonly adminName: string;
  readonly adminPassword: string;
  readonly sessionTtlSeconds: number;
}

export type DatabaseConfig = DataSourceOptions;

export interface JwtConfig {
  readonly secret: string;
  readonly expiresIn: string;
}

export interface MessagingConfig {
  readonly url: string;
  readonly auditQueue: string;
  readonly maxAttempts: number;
  readonly retryDelayMs: number;
  readonly workerConcurrency: number;
  readonly retryMaxDelayMs: number;
  readonly publishTimeoutMs: number;
  readonly heartbeatSeconds: number;
  readonly reconnectSeconds: number;
}
export interface AuditConfig {
  readonly mongoUri: string;
}
