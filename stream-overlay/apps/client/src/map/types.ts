interface Player {
  id: string;
  x: number;
  y: number;
  viewDirectionRad: number;
  color: string;
  layer?: string;
  hasBomb?: boolean;
  focused?: boolean;
}

interface StateChange {
  players: Player[];
}
