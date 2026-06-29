// apps/auth-service/src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// 👇 Point explicitly to your local generated folder
import { PrismaClient } from '../generated/prisma/client';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private configService: ConfigService) {
    const connectionString = configService.get<string>('DATABASE_URL');
    
    if (!connectionString) {
      throw new Error('DATABASE_URL is missing from environment configurations.');
    }

    // 1. Create a native connection pool using node-postgres
    const pool = new Pool({ connectionString });

    // 2. Wrap it inside Prisma's official PG adapter
    const adapter = new PrismaPg(pool);

    // 3. Forward the adapter configuration directly to the base PrismaClient class
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('Connected to DB Successfully')
  }
  
  async onModuleDestroy() {
    await this.$disconnect();
    console.log('Disconnected from DB successfully')
  }
}

