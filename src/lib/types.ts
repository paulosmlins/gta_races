export type RaceType = "laps" | "sprint";

export interface Checkpoint {
  x: number;
  y: number;
}

export interface Race {
  id: string;
  name: string;
  type: RaceType;
  laps: number;
  active: boolean;
  checkpoints: Checkpoint[];
}
