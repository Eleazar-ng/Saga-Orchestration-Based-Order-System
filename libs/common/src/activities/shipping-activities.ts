export interface ShippingActivities {
  dispatchShipping(orderId: string, input: any): Promise<string>;  // returns tracking number
  cancelShipment(trackingNumber: string): Promise<void>;            // compensating
}