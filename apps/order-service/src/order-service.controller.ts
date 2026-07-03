import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrderServiceService } from './order-service.service';
import type { CheckoutInput } from '@app/common';

@Controller()
export class OrderServiceController {
  constructor(private readonly orderServiceService: OrderServiceService) {}

  @Get()
  getHello(): string {
    return this.orderServiceService.getHello();
  }

  @Post()
  async checkout(@Body() input: CheckoutInput) {
    return this.orderServiceService.startCheckout(input);
  }
}
