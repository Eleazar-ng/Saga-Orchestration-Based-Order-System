import { InventoryItem } from '../activities/inventory-activities';
import { PaymentDetails } from '../activities/payment-activities';

export interface CheckoutInput {
  customerId: string;
  items: InventoryItem[];
  payment: PaymentDetails;
  shippingAddress: any;
}

export interface CheckoutResult {
  orderId: string;
  status: 'COMPLETED' | 'CANCELLED';
}