import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { WinstonModule } from 'nest-winston';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/ users.module';
import { AuditModule } from './audit/audit.module'; 
import { winstonConfig } from './config/logger.config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';

@Module({
  imports: [
    // ── Configuration ──────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // ── Logger ─────────────────────────────────────────────
    WinstonModule.forRoot(winstonConfig),

    // ── Rate limiting ──────────────────────────────────────
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000,  limit: 10 },
      { name: 'long',  ttl: 60000, limit: 200 },
    ]),

    // ── Database ───────────────────────────────────────────
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host:     config.get<string>('database.host'),
        port:     config.get<number>('database.port'),
        username: config.get<string>('database.username'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.name'),
        ssl: config.get<boolean>('database.ssl')
          ? { rejectUnauthorized: false }
          : false,
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: false,          // always false in production
        logging: config.get('app.env') === 'development',
        extra: {
          max: 20,                   // connection pool
          idleTimeoutMillis: 30000,
        },
      }),
    }),

    // ── Feature modules ────────────────────────────────────
    AuthModule,
    UsersModule,
    AuditModule,
  ],
})
export class AppModule {}