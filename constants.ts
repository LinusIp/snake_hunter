import { GameConfig } from './types';

export const GRID_SIZE = 15; // -7 to 7
export const CELL_SIZE = 1;

export const CONFIG: GameConfig = {
  gridSize: GRID_SIZE,
  initialSpeed: 150,
  speedIncrement: 2,
};

export const COLORS = {
  SNAKE_HEAD: '#059669', // Emerald 600 (Darker)
  SNAKE_BODY: '#10b981', // Emerald 500
  CASTLE_BASE: '#94a3b8', // Slate 400
  CASTLE_ROOF: '#ef4444', // Red 500
  GRID_FLOOR: '#1e293b', // Slate 800
  GRID_LINES: '#334155', // Slate 700
};