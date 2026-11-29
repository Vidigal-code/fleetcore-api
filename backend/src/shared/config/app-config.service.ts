import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Environment } from './env.validation';
import type { SecurityConfig } from './security.config';
import type { SwaggerConfig } from './swagger.config';
import {
  AppConfig,
  AuthConfig,
  AuditConfig,
  DatabaseConfig,
  JwtConfig,
  MessagingConfig,
  RateLimitConfig,
  RedisConfig,
} from './app-config.types';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService) {}

  get environment(): Environment {
    return (
      this.configService.get<Environment>('NODE_ENV') ?? Environment.Development
    );
  }

  get app(): AppConfig {
    return (
      this.configService.get<AppConfig>('app') ?? {
        name: 'fleetcore-api',
        port: 3000,
        globalPrefix: 'api',
      }
    );
  }

  get redis(): RedisConfig {
    return {
      host: this.configService.get<string>('redis.host', 'redis'),
      port: this.configService.get<number>('redis.port', 6379),
      ttlSeconds: this.configService.get<number>('redis.ttlSeconds', 60),
      lockTtlSeconds: this.configService.get<number>(
        'redis.lockTtlSeconds',
        30,
      ),
    };
  }

  get rateLimit(): RateLimitConfig {
    return (
      this.configService.get<RateLimitConfig>('rateLimit') ?? {
        enabled: true,
        windowSeconds: 60,
        maxRequests: 100,
        authWindowSeconds: 60,
        authMaxRequests: 10,
      }
    );
  }

  get auth(): AuthConfig {
    const config = this.configService.get<AuthConfig>('auth');
    if (!config) {
      throw new Error('Auth configuration is missing');
    }
    return config;
  }

  get database(): DatabaseConfig {
    const database = this.configService.get<DatabaseConfig>('database');
    if (!database) {
      throw new Error('Database configuration is missing');
    }

    return database;
  }

  get jwt(): JwtConfig {
    return {
      secret: this.configService.getOrThrow<string>('jwt.secret'),
      expiresIn: this.configService.get<string>('jwt.expiresIn', '3600s'),
    };
  }

  get messaging(): MessagingConfig {
    return this.configService.getOrThrow<MessagingConfig>('messaging');
  }
  get audit(): AuditConfig {
    return {
      mongoUri: this.configService.getOrThrow<string>('audit.mongoUri'),
    };
  }

  get security(): SecurityConfig {
    return this.configService.getOrThrow<SecurityConfig>('security');
  }

  get swagger(): SwaggerConfig {
    return (
      this.configService.get<SwaggerConfig>('swagger') ?? { documents: [] }
    );
  }
}
