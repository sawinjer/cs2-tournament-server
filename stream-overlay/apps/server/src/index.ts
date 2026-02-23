import { Elysia } from "elysia";
import { env } from "./env/env";
import { ElysiaWS } from "elysia/dist/ws";
import { EventData } from "@repo/schema";

let connections: ElysiaWS[] = [];

const app = new Elysia()
  .post("/", async (ctx) => {
    try {
      const body = EventData.safeParse(ctx.body);

      if (!body.success) {
        return ctx.status("Bad Request", body.error);
      }

      const data = JSON.stringify(body.data);

      await Promise.all(
        connections.map((connection) => connection.sendText(data)),
      );

      return "Success";
    } catch (err) {
      console.error("[ERR]", err);

      return ctx.status(500, "Unknown error occured");
    }
  })
  .listen(env.PORT);

const ws = new Elysia({
  websocket: {
    idleTimeout: 960,
  },
})
  .ws("/ws", {
    open(socket) {
      console.log("NEW CONNECTION", socket.id);
      connections.push(socket);
    },
    message(ws, message) {
      ws.send(message);
    },
    close(socket) {
      console.log("CONNECTION CLOSED", socket.id);
      connections = connections.filter(
        (connection) => connection.id !== socket.id,
      );
    },
  })
  .listen(env.WS_PORT);

console.log(`Server running at ${app.server?.hostname}:${app.server?.port}`);
console.log(`Websocket running at ${ws.server?.hostname}:${ws.server?.port}`);
