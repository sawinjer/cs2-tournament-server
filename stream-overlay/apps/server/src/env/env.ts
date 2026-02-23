import z from "zod";
import { numerifyFields } from "../utils/numerifyFields";

const port = z.number().int().min(1).max(65535);

export const env = z
  .object({
    PORT: port,
    WS_PORT: port,
  })
  .parse(numerifyFields(process.env, "PORT", "WS_PORT"));
