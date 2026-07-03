import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrderServiceController } from './order-service.controller';
import { OrderServiceService } from './order-service.service';
import { PrismaModule } from './prisma/prisma.module';
import { TemporalModule } from '@app/temporal';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: 'apps/order-service/.env', // Points directly to this service's env
      isGlobal: true,
    }),
    PrismaModule,
    TemporalModule.register({
      taskQueue: 'order-task-queue',
      address: process.env.TEMPORAL_HOST,
      activities: {
        createOrderRecord: (orderService: OrderServiceService) => orderService.createPendingOrder.bind(orderService),
        completeOrderRecord: (orderService: OrderServiceService) => orderService.completeOrder.bind(orderService),
        cancelOrderRecord: (orderService: OrderServiceService) => orderService.cancelOrder.bind(orderService),
      } ,
      // Pass the relative path to your deterministic saga file
      workflowsPath: path.join(__dirname, 'temporal', 'workflows', 'checkout.workflow.ts'),
    })
  ],
  controllers: [OrderServiceController],
  providers: [OrderServiceService],
})
export class OrderServiceModule {}
