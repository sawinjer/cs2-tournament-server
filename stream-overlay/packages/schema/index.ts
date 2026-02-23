import { z } from "zod";

export enum EventType {
  BombPlanted = "BOMB_PLANTED",
}

export const EventData = z.union([
  z.object({
    type: z.literal(EventType.BombPlanted),
  }),
]);

