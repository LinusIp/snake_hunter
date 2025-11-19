import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Direction, Vector2 } from './types';
import { CONFIG, GRID_SIZE } from './constants';
import GameScene from './components/GameScene';
import { Trophy, RotateCcw, Play, Skull } from 'lucide-react';

// Initial setup: Head at (0,0), Body at (0,1), Tail at (0,2)
// This ensures when we move UP (Direction.UP is usually -Z or -Y), we move AWAY from the body.
const INITIAL_SNAKE: Vector2[] = [[0, 0], [0, 1], [0, 2]];
const INITIAL_DIRECTION = Direction.UP;
const INITIAL_FOOD: Vector2 = [0, -4];

// Helper to generate random coordinate
const getRandomCoordinate = (): number => {
  return Math.floor(Math.random() * (GRID_SIZE * 2 + 1)) - GRID_SIZE;
};

const getRandomPosition = (snakeSegments: Vector2[]): Vector2 => {
  let position: Vector2;
  let isCollision;
  do {
    position = [getRandomCoordinate(), getRandomCoordinate()];
    // eslint-disable-next-line no-loop-func
    isCollision = snakeSegments.some(([x, z]) => x === position[0] && z === position[1]);
  } while (isCollision);
  return position;
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Game State Refs for Loop (avoiding re-renders for logic)
  const snakeRef = useRef<Vector2[]>(INITIAL_SNAKE);
  const directionRef = useRef<Direction>(INITIAL_DIRECTION);
  const nextDirectionRef = useRef<Direction>(INITIAL_DIRECTION); // Queue next turn to prevent instant 180
  const foodRef = useRef<Vector2>(INITIAL_FOOD);
  const speedRef = useRef<number>(CONFIG.initialSpeed);
  const lastUpdateRef = useRef<number>(0);
  const requestRef = useRef<number>();

  // React state for rendering
  const [snake, setSnake] = useState<Vector2[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Vector2>(INITIAL_FOOD);

  // Audio Refs
  const eatSound = useRef<HTMLAudioElement | null>(null);
  const dieSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    eatSound.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'); // Construction/Crumble sound
    dieSound.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3'); // Retro lose
    if (eatSound.current) eatSound.current.volume = 0.3;
    if (dieSound.current) dieSound.current.volume = 0.4;
  }, []);

  const playSound = (type: 'eat' | 'die') => {
    if (type === 'eat' && eatSound.current) {
      eatSound.current.currentTime = 0;
      eatSound.current.play().catch(() => {});
    } else if (type === 'die' && dieSound.current) {
      dieSound.current.currentTime = 0;
      dieSound.current.play().catch(() => {});
    }
  };

  const resetGame = () => {
    setScore(0);
    setGameState(GameState.PLAYING);
    
    // Reset Refs
    snakeRef.current = [...INITIAL_SNAKE];
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    foodRef.current = getRandomPosition(snakeRef.current);
    speedRef.current = CONFIG.initialSpeed;
    
    // Reset State
    setSnake(snakeRef.current);
    setFood(foodRef.current);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const currentDir = directionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir !== Direction.DOWN) nextDirectionRef.current = Direction.UP;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir !== Direction.UP) nextDirectionRef.current = Direction.DOWN;
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir !== Direction.RIGHT) nextDirectionRef.current = Direction.LEFT;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir !== Direction.LEFT) nextDirectionRef.current = Direction.RIGHT;
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameLoop = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;

    if (time - lastUpdateRef.current > speedRef.current) {
      // Update Game Logic
      
      // 1. Update Direction from Queue
      directionRef.current = nextDirectionRef.current;
      
      // 2. Calculate New Head
      const head = snakeRef.current[0];
      let newHead: Vector2;

      switch (directionRef.current) {
        case Direction.UP:    newHead = [head[0], head[1] - 1]; break;
        case Direction.DOWN:  newHead = [head[0], head[1] + 1]; break;
        case Direction.LEFT:  newHead = [head[0] - 1, head[1]]; break;
        case Direction.RIGHT: newHead = [head[0] + 1, head[1]]; break;
      }

      // 3. Check Collisions (Walls)
      if (
        newHead[0] < -GRID_SIZE || newHead[0] > GRID_SIZE ||
        newHead[1] < -GRID_SIZE || newHead[1] > GRID_SIZE
      ) {
        handleGameOver();
        return;
      }

      // 4. Check Collisions (Self)
      // Determine if we are about to eat, because that affects if the tail moves
      const willEat = newHead[0] === foodRef.current[0] && newHead[1] === foodRef.current[1];
      
      // If we eat, the tail stays put (snake grows). If we don't eat, the tail moves.
      // We should ignore the last segment if we are not eating, allowing us to chase our tail.
      const segmentsToCheck = willEat ? snakeRef.current : snakeRef.current.slice(0, -1);
      const isSelfCollision = segmentsToCheck.some(segment => segment[0] === newHead[0] && segment[1] === newHead[1]);
      
      if (isSelfCollision) {
        handleGameOver();
        return;
      }

      // 5. Move Snake
      const newSnake = [newHead, ...snakeRef.current];
      if (!willEat) {
        // Remove tail
        newSnake.pop();
      } else {
        // Ate food
        playSound('eat');
        setScore(prev => {
          const newScore = prev + 1;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        
        // Speed up
        speedRef.current = Math.max(50, speedRef.current - CONFIG.speedIncrement);
        
        // Move Food
        foodRef.current = getRandomPosition(newSnake);
        setFood(foodRef.current);
      }

      snakeRef.current = newSnake;
      setSnake([...newSnake]); // Trigger Render
      lastUpdateRef.current = time;
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, highScore]);

  const handleGameOver = () => {
    playSound('die');
    setGameState(GameState.GAME_OVER);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  // Start/Stop Loop based on State
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      lastUpdateRef.current = performance.now();
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, gameLoop]);


  return (
    <div className="relative w-full h-screen bg-slate-900 text-white select-none">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <GameScene snake={snake} food={food} />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8">
        
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold pixel-font text-emerald-400 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">
              CASTLE HUNTER
            </h1>
            <p className="text-slate-400 mt-2 font-semibold">VOXEL EDITION</p>
          </div>

          <div className="flex gap-6">
            <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <Trophy className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Score</p>
                <p className="text-2xl font-mono font-bold">{score}</p>
              </div>
            </div>
            <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 flex items-center gap-3">
               <div className="p-2 bg-purple-500/20 rounded-lg">
                <Trophy className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Best</p>
                <p className="text-2xl font-mono font-bold">{highScore}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Hint */}
        {gameState === GameState.PLAYING && (
          <div className="self-center bg-black/30 backdrop-blur-sm px-6 py-3 rounded-full border border-white/5 text-sm text-slate-400">
            Use <span className="text-white font-bold mx-1">WASD</span> or <span className="text-white font-bold mx-1">Arrows</span> to move
          </div>
        )}
      </div>

      {/* Menu Overlays */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="text-center pointer-events-auto animate-in fade-in zoom-in duration-300">
            <h2 className="text-6xl pixel-font text-white mb-8 drop-shadow-2xl">READY?</h2>
            <button 
              onClick={resetGame}
              className="group relative px-8 py-4 bg-emerald-500 hover:bg-emerald-400 transition-all rounded-lg font-bold text-xl flex items-center justify-center gap-3 mx-auto shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] hover:shadow-[0_0_60px_-10px_rgba(16,185,129,0.7)] hover:-translate-y-1"
            >
              <Play className="w-6 h-6 fill-current" />
              START GAME
            </button>
            <p className="mt-6 text-slate-400 text-sm">Hunt the castles. Grow the beast.</p>
          </div>
        </div>
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-red-900/80 backdrop-blur-md">
          <div className="text-center pointer-events-auto animate-in slide-in-from-bottom-10 duration-300">
            <Skull className="w-24 h-24 mx-auto text-red-200 mb-6 animate-pulse" />
            <h2 className="text-5xl pixel-font text-white mb-2">GAME OVER</h2>
            <p className="text-xl text-red-200 mb-8">Your reign has ended.</p>
            
            <div className="flex gap-4 justify-center">
               <button 
                onClick={resetGame}
                className="px-8 py-3 bg-white text-red-900 hover:bg-gray-100 transition-colors rounded-lg font-bold text-lg flex items-center gap-2 shadow-xl"
              >
                <RotateCcw className="w-5 h-5" />
                TRY AGAIN
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;