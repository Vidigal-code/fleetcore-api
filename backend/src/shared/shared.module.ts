import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';

import { RedisService } from './cache/redis.service';
import { RepositoryCacheService } from './cache/repository-cache.service';
import { RedisLockService } from './cache/redis-lock.service';
import { RateLimitService } from './cache/rate-limit.service';
import { UnitOfWork } from './unit-of-work/unit-of-work';
import { AppConfigService } from './config/app-config.service';
import { FleetCacheState } from './cache/fleet-cache-state.orm-entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService): DataSourceOptions => {
        const options = configService.get<DataSourceOptions>('database');
        if (!options) {
          throw new Error('Database configuration is missing');
        }
        return options;
      },
    }),
    TypeOrmModule.forFeature([FleetCacheState]),
  ],
  providers: [
    UnitOfWork,
    RedisService,
    RepositoryCacheService,
    RedisLockService,
    RateLimitService,
    AppConfigService,
  ],
  exports: [
    UnitOfWork,
    RedisService,
    RepositoryCacheService,
    RedisLockService,
    RateLimitService,
    AppConfigService,
  ],
})
export class SharedModule {}
