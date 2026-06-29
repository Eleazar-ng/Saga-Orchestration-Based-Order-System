export interface InventoryItem {
  productId: string;
  quantity: number;
}

export interface InventoryActivities {
  reserveInventory(items: InventoryItem[]): Promise<void>;
  releaseInventory(items: InventoryItem[]): Promise<void>;
}