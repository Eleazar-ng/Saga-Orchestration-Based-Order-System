export interface PaymentDetails {
  email: string;
  amountInKobo: number;
  reference: string;
}

export interface PaymentActivities {
  processPaystackPayment(details: PaymentDetails): Promise<string>; // returns authorization code
  voidPaystackAuthorization(authCode: string): Promise<void>;  //compensating
}