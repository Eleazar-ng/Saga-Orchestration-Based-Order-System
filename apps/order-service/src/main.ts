import { NestFactory } from '@nestjs/core';
import { OrderServiceModule } from './order-service.module';

async function bootstrap() {
  const app = await NestFactory.create(OrderServiceModule);

  // app.enableShutdownHooks(); 

  const port = process.env.port ?? 3000
  await app.listen(port);
  console.log(`Order Service started running on port ${port}`);
}
bootstrap();
