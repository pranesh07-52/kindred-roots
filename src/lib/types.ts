export type EventType = "CollectionEvent" | "ProcessingStep" | "QualityTest";

export interface ChainEvent {
  id: string;
  productId: string;
  productName?: string;
  timestamp: number;
  actor: string;
  latitude: number;
  longitude: number;
  type: EventType;
  data: Record<string, string | number | boolean>;
  previousHash: string;
  hash: string;
}

export interface ProductMeta {
  productId: string;
  productName: string;
  recalled: boolean;
  recallReason?: string;
}
