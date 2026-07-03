// import { CheckoutInput, OrderActivities } from "@app/common";
// import { OrderServiceService } from "../../order-service.service";


// /**
//  * Creates Temporal activity implementations that delegate to the OrderService.
//  * This ensures the service layer remains the single source of truth.
//  */
// export function createOrderActivities(orderService: OrderServiceService): OrderActivities {
//   return {
//     createOrderRecord: (input: CheckoutInput) => orderService.createPendingOrder(input),
//     completeOrderRecord: (orderId: string) => orderService.completeOrder(orderId),
//     cancelOrderRecord: (orderId: string) => orderService.cancelOrder(orderId),
//   };
// }