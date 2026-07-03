import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { CheckoutInput, CheckoutResult } from '@app/common';
import { Client } from 'nestjs-temporal-core';
import { CheckoutWorkflow } from './temporal/workflows/checkout.workflow';

@Injectable()
export class OrderServiceService {
  constructor(
    @Inject('TEMPORAL_CLIENT') private readonly client: Client,
    private prisma: PrismaService
  ){}

  async startCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const handle = await this.client.workflow.start(CheckoutWorkflow, {
      args: [input],
      taskQueue: 'order-task-queue',       // workflow execution on order-task-queue
      workflowId: `checkout-${input.payment.reference}`,
    });
    return await handle.result();
  }

    /**
   * Creates a new order in PENDING state.
   * Returns the newly created order ID.
   */
  async createPendingOrder(input: CheckoutInput): Promise<string> {
    const order = await this.prisma.order.create({
      data: {
        customerId: input.customerId,
        status: 'PENDING',
      },
    });
    return order.id;
  }

    /**
   * Marks an order as COMPLETED.
   */
  async completeOrder(orderId: string): Promise<void> {
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'COMPLETED' },
    });
  }

    /**
   * Marks an order as CANCELLED_ORCHESTRATION_FAILURE.
   */
  async cancelOrder(orderId: string): Promise<void> {
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'FAILED' },
    });
  }

    /**
   * Retrieves an order by ID (useful for status queries).
   */
  async findOrder(orderId: string) {
    return this.prisma.order.findUnique({ where: { id: orderId } });
  }


  getHello(): string {
    return 'Hello World!';
  }
}
