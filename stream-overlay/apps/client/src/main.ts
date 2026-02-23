import { EventData, EventType } from "@repo/schema";
import { initBombScene } from "./bomb";
import { BombAnimation } from "./bomb/animation";
import { assert } from "./assert";
import { MapAnimations } from "./map/animations";

const init = async () => {
  const mapContainer = assert(
    document.getElementById("map-container"),
    new Error("FAILED TO INIT MAP, Reason - #map-container not found"),
  );

  const bombContainer = assert(
    document.getElementById("bomb-container"),
    new Error(
      "FAILED TO INIT BOMB SCENE, Reason - #bomb-container was not found",
    ),
  );

  const { bombModel, setBombText } = await initBombScene(bombContainer);
  const bombAnimations = new BombAnimation(bombModel, setBombText);
  const mapAnimations = new MapAnimations(mapContainer, "de_vertigo");

  let x = 200;
  let y = 200;
  mapAnimations.commitUpdate({
    players: [
      {
        id: "1",
        x,
        y,
        color: "#ff00ff",
        viewDirectionRad: Math.PI,
        hasBomb: true,
        focused: true,
      },
      { id: "2", x, y, color: "#ff00ff", viewDirectionRad: 0 },
    ],
  });

  let switchLevel = false;
  setInterval(async () => {
    switchLevel = !switchLevel;
    await mapAnimations.commitUpdate({
      players: [
        {
          id: "1",
          x: x + 30 * Math.random() - 15,
          y: y + 30 * Math.random() - 15,
          color: "#ff00ff",
          viewDirectionRad: 0,
          hasBomb: true,
          focused: true,
          layer: switchLevel ? "lower" : "",
        },
        {
          id: "2",
          x: x + 30 * Math.random() - 15,
          y: y + 30 * Math.random() - 15,
          color: "#ff00ff",
          viewDirectionRad: Math.PI * Math.random(),
        },
      ],
    });
  }, 1000);
  const websocket = new WebSocket("ws://localhost:3502/ws");

  websocket.addEventListener("message", async (e) => {
    const data = EventData.parse(JSON.parse(e.data));

    switch (data.type) {
      case EventType.BombPlanted:
        await Promise.all([
          bombAnimations.showBomb(),
          bombAnimations.typePinCode(),
        ]);
        await bombAnimations.hideBomb();
        break;
    }
  });
};
init();
