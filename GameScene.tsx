import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, SoftShadows, Environment, Stars } from '@react-three/drei';
import { Vector2 } from '../types';
import Snake from './Snake';
import Castle from './Castle';
import Floor from './Floor';

interface GameSceneProps {
  snake: Vector2[];
  food: Vector2;
}

const GameScene: React.FC<GameSceneProps> = ({ snake, food }) => {
  return (
    <Canvas shadows camera={{ position: [8, 12, 8], fov: 45 }}>
      <color attach="background" args={['#0f172a']} />
      <SoftShadows size={15} focus={0.5} samples={10} />
      
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 20, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight position={[-10, 5, -10]} intensity={0.5} color="#fbbf24" />

      {/* Environment */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Environment preset="night" />

      {/* Game Objects */}
      <Floor />
      <Snake segments={snake} />
      <Castle position={food} />

      {/* Controls */}
      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        maxPolarAngle={Math.PI / 2.5} 
        minPolarAngle={Math.PI / 4}
      />
    </Canvas>
  );
};

export default GameScene;
