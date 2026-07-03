import { proxyActivities, ApplicationFailure } from '@temporalio/workflow';
import { 
  OrderActivities, InventoryActivities, InventoryItem, PaymentActivities,
  InvoiceActivities, ShippingActivities, PaymentDetails
} from '@app/common';
import { CheckoutInput, CheckoutResult } from '@app/common';
// import type { InventoryActivities, InventoryItem } from '@ecommerce/shared/activities/inventory-activities';
// import type { PaymentActivities, PaymentDetails } from '@ecommerce/shared/activities/payment-activities';
// import type { InvoiceActivities } from '@ecommerce/shared/activities/invoice-activities';
// import type { ShippingActivities } from '@ecommerce/shared/activities/shipping-activities';
// import { CheckoutInput, CheckoutResult } from 'packages/shared/src/dtos/checkout.dto';

// Proxy local activities (order-task-queue)
const {
  createOrderRecord,
  completeOrderRecord,
  cancelOrderRecord,
} = proxyActivities<OrderActivities>({
  startToCloseTimeout: '30 seconds',
  taskQueue: 'order-task-queue',
});

// Proxy remote activities with their dedicated task queues
const { reserveInventory, releaseInventory } = proxyActivities<InventoryActivities>({
  startToCloseTimeout: '30 seconds',
  taskQueue: 'inventory-task-queue',
});

const { processPaystackPayment, voidPaystackAuthorization } = proxyActivities<PaymentActivities>({
  startToCloseTimeout: '1 minute',
  taskQueue: 'payment-task-queue',
});

const { generateInvoice, cancelInvoice } = proxyActivities<InvoiceActivities>({
  startToCloseTimeout: '30 seconds',
  taskQueue: 'invoice-task-queue',
});

const { dispatchShipping, cancelShipment } = proxyActivities<ShippingActivities>({
  startToCloseTimeout: '30 seconds',
  taskQueue: 'shipping-task-queue',
});

export async function CheckoutWorkflow(input: CheckoutInput): Promise<CheckoutResult> {
  let orderId: string | undefined;
  let authCode: string | undefined;
  let invoiceId: string | undefined;
  let trackingNumber: string | undefined;

  try {
    // 1. Create order record (local)
    orderId = await createOrderRecord(input);

    // 2. Reserve inventory (remote: inventory-task-queue)
    await reserveInventory(input.items);

    // 3. Process payment via Paystack (remote: payment-task-queue)
    authCode = await processPaystackPayment(input.payment);

    // 4. Generate invoice (remote: invoice-task-queue)
   invoiceId = await generateInvoice(orderId, input);

    // 5. Dispatch shipping (remote: shipping-task-queue)
    trackingNumber = await dispatchShipping(orderId, input);

    // 6. Complete order (local)
    await completeOrderRecord(orderId);

    return { orderId, status: 'COMPLETED' };
  } catch (err:any) {
    // Compensation block – executed only if order was created

    // If shipping was dispatched, attempt to cancel it
    if (trackingNumber) {
      await cancelShipment(trackingNumber).catch((e) =>
        console.error('Compensation: cancelShipment failed', e),
      );
    }

    // If invoice was generated, cancel it
    if (invoiceId) {
      await cancelInvoice(invoiceId).catch((e) =>
        console.error('Compensation: cancelInvoice failed', e),
      );
    }

    // If payment was authorized, void it
    if (authCode) {
      await voidPaystackAuthorization(authCode).catch((e) =>
        console.error('Compensation: voidPaystackAuthorization failed', e),
      );
    }

    if (orderId) {
      // Reverse chronological order
      // Release inventory (idempotent best-effort)
      await releaseInventory(input.items).catch(() =>
        console.error('Compensation: releaseInventory failed'),
      );
      // Cancel order
      await cancelOrderRecord(orderId).catch(() =>
        console.error('Compensation: cancelOrderRecord failed'),
      );
    }

    // Re-throw to mark the workflow as failed
    throw err instanceof ApplicationFailure ? err : ApplicationFailure.nonRetryable(err.message);
  }
}