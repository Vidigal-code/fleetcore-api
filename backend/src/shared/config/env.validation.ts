import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MinLength,
  validateSync,
} from 'class-validator';

export enum Environment {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @IsPositive()
  HTTP_PORT: number = 3000;

  @IsOptional()
  @IsInt()
  @IsPositive()
  FRONTEND_PORT?: number;

  @IsString()
  SQLSERVER_HOST = 'sqlserver';

  @IsInt()
  @IsPositive()
  SQLSERVER_PORT: number = 1433;

  @IsString()
  SQLSERVER_USER = 'sa';

  @IsString()
  @MinLength(1)
  SQLSERVER_PASSWORD!: string;

  @IsString()
  SQLSERVER_DB = 'fleetcore';

  @IsString()
  REDIS_HOST = 'redis';

  @IsInt()
  @IsPositive()
  REDIS_PORT: number = 6379;

  @IsInt()
  @IsPositive()
  REDIS_TTL_SECONDS: number = 60;

  @IsString()
  @MinLength(32)
  JWT_SECRET!: string;

  @IsString()
  @Matches(/^\d+[smhd]$/)
  JWT_EXPIRES_IN = '3600s';

  @IsOptional()
  @IsString()
  ADMIN_NICKNAME?: string;

  @IsOptional()
  @IsString()
  ADMIN_EMAIL?: string;

  @IsOptional()
  @IsString()
  ADMIN_NAME?: string;

  @IsString()
  @MinLength(12)
  ADMIN_PASSWORD!: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  AUTH_SESSION_TTL_SECONDS?: number;

  @IsOptional()
  @IsString()
  DATABASE_TYPE?: string;

  @IsOptional()
  @IsString()
  DATABASE_SQLITE_PATH?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  REDIS_LOCK_TTL?: number;

  @IsOptional()
  @IsString()
  RATE_LIMIT_ENABLED?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  RATE_LIMIT_WINDOW_SECONDS?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  RATE_LIMIT_MAX_REQUESTS?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  RATE_LIMIT_AUTH_MAX_REQUESTS?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  RATE_LIMIT_AUTH_WINDOW_SECONDS?: number;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(
      `Environment validation error: ${errors.map((error) => Object.values<string>(error.constraints ?? {}).join(', ')).join('; ')}`,
    );
  }
  return validated;
}
