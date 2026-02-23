import { animate } from "../animate";
import { assert } from "../assert";
import { applyProgress, getProgress } from "../utils";

const SIZE_OF_PLAYER_RELATIVE_TO_WIDTH = 0.03;
const FOCUSED_BORDER_WITH = 1;
const MAP_CHANGE_ANIMATION_DURATION = 500;
const TRIANGLE_HEIGHT_RELATIVE_TO_RADIUS = 0.6;
const TRIANGLE_WIDTH_RELATIVE_TO_RADIUS = 2.8;

export class MapAnimations {
  ctx: CanvasRenderingContext2D;
  background: HTMLImageElement;
  players: Player[] = [];

  private get width() {
    return this.ctx.canvas.width;
  }

  private get height() {
    return this.ctx.canvas.height;
  }

  private get playerCircleRadious() {
    return this.width * SIZE_OF_PLAYER_RELATIVE_TO_WIDTH;
  }

  constructor(
    container: HTMLElement,
    private mapName: string,
  ) {
    const canvas = document.createElement("canvas");
    const background = createBackgorund(mapName);

    const { width, height } = container.getBoundingClientRect();

    canvas.height = height;
    canvas.width = width;

    const ctx = assert(
      canvas.getContext("2d"),
      new Error("Cannot create context"),
    );

    container.append(canvas);
    container.append(background);

    this.ctx = ctx;
    this.background = background;
  }

  async commitUpdate(change: StateChange) {
    const playerIds = new Set(this.players.map((player) => player.id));
    const newlyAddedPlayers = change.players.filter(
      (player) => !playerIds.has(player.id),
    );
    this.players.push(...newlyAddedPlayers);
    this.clear();

    for (const player of this.players) {
      const layer = player.layer;
      const src = getBackgroundSource(this.mapName, layer);

      if (player.focused && this.background.src !== src) {
        this.background.src = src;
      }

      this.drawPlayer(player);
    }

    const changedPlayers = change.players.reduce<Record<string, Player>>(
      (acc, player) => {
        acc[player.id] = player;
        return acc;
      },
      {},
    );

    await animate((ms, params) => {
      if (ms > MAP_CHANGE_ANIMATION_DURATION) {
        params.endAnimation();
        return;
      }

      const progress = getProgress(ms, MAP_CHANGE_ANIMATION_DURATION);
      this.clear();

      for (const player of this.players) {
        const change = changedPlayers[player.id];
        if (!change) {
          this.drawPlayer(player);
          continue;
        }

        this.drawPlayer({
          ...player,
          x: applyProgress(progress, player.x, change.x),
          y: applyProgress(progress, player.y, change.y),
          viewDirectionRad: applyProgress(
            progress,
            player.viewDirectionRad,
            change.viewDirectionRad,
          ),
          color: change.color,
        });
      }
    });

    this.players = this.players.map((player) => {
      const change = changedPlayers[player.id];

      return change || player;
    });
  }

  private drawPlayer(player: Player) {
    this.drawDirectionTriangle(player.x, player.y, player.viewDirectionRad);

    if (player.focused) {
      this.circle(player.x, player.y, {
        color: "#ffffff",
        size: this.playerCircleRadious + FOCUSED_BORDER_WITH,
      });
    }

    this.circle(player.x, player.y, { color: player.color });
  }

  private clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private circle(
    x: number,
    y: number,
    params: { color: string; size?: number },
  ) {
    const prevFill = this.ctx.fillStyle;
    this.ctx.beginPath();
    this.ctx.arc(x, y, params.size || this.playerCircleRadious, 0, Math.PI * 2);
    this.ctx.fillStyle = params.color;
    this.ctx.fill();
    this.ctx.fillStyle = prevFill;
  }

  private drawDirectionTriangle(x: number, y: number, angleRad: number) {
    const distanceToOrigin =
      this.playerCircleRadious * (1 + TRIANGLE_HEIGHT_RELATIVE_TO_RADIUS);
    const triangleWidth =
      this.playerCircleRadious * TRIANGLE_WIDTH_RELATIVE_TO_RADIUS;
    const angleDifference = Math.atan(
      triangleWidth / (this.playerCircleRadious * 2),
    );

    const topX = x + Math.sin(angleRad) * distanceToOrigin;
    const topY = y + Math.cos(angleRad) * distanceToOrigin;

    const bottomLeftX =
      x + Math.sin(angleRad + angleDifference) * this.playerCircleRadious;
    const bottomLeftY =
      y + Math.cos(angleRad + angleDifference) * this.playerCircleRadious;

    const bottomRightX =
      x + Math.sin(angleRad - angleDifference) * this.playerCircleRadious;
    const bottomRightY =
      y + Math.cos(angleRad - angleDifference) * this.playerCircleRadious;

    const prevFill = this.ctx.fillStyle;

    this.ctx.beginPath();
    this.ctx.moveTo(bottomLeftX, bottomLeftY);
    this.ctx.lineTo(topX, topY);
    this.ctx.lineTo(bottomRightX, bottomRightY);
    this.ctx.closePath();
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fill();
    this.ctx.fillStyle = prevFill;
  }
}

const getBackgroundSource = (mapName: string, layer?: string) => {
  const fileName = [mapName, layer, "radar"].filter(Boolean).join("_");

  return `/map/${fileName}.png`;
};

const createBackgorund = (mapName: string) => {
  const element = document.createElement("img");

  element.src = getBackgroundSource(mapName);
  element.alt = `Radar for ${mapName}`;
  element.classList.add("radar");

  return element;
};
