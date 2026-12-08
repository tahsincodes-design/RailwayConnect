export type TrainType = "Intercity" | "Mail" | "Commuter" | "Local";

export interface Train {
  id: number;
  name: string;
  fare:{
    amountMinor: number;
    currency: "BDT";
  }
  type: TrainType;
  capacity: number;
  created_at: Date;
  updated_at: Date;
}