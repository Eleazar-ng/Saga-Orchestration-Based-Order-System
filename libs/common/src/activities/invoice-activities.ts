export interface InvoiceActivities {
  generateInvoice(orderId: string, input: any): Promise<string>;  // returns invoiceId
  cancelInvoice(invoiceId: string): Promise<void>;                  // compensating
}