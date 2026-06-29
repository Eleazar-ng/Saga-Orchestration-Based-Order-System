import type { CheckoutInput } from "../dtos/checkout.dto.ts";

export interface OrderActivities {
  createOrderRecord(input: CheckoutInput): Promise<string>;       // returns orderId
  completeOrderRecord(orderId: string): Promise<void>;
  cancelOrderRecord(orderId: string): Promise<void>;
}