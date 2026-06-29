import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrderServiceController } from './order-service.controller';
import { OrderServiceService } from './order-service.service';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [ConfigModule.forRoot({
      envFilePath: 'apps/order-service/.env', // Points directly to this service's env
      isGlobal: true,
    }),PrismaModule],
  controllers: [OrderServiceController],
  providers: [OrderServiceService],
})
export class OrderServiceModule {}
