export type Vector2 = [number, number];
export type Vector3 = [number, number, number];

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

export enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT
}

export interface GameConfig {
  gridSize: number;
  initialSpeed: number;
  speedIncrement: number;
}
