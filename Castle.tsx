import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Vector2 } from '../types';
import { COLORS } from '../constants';

interface CastleProps {
  position: Vector2;
}

const Castle: React.FC<CastleProps> = ({ position }) => {
  const [x, z] = position;
  const groupRef = useRef<Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle floating animation
      groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 3) * 0.2;
      // Slow rotation
      groupRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[x, 0.5, z]}>
      {/* Main Keep */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial color={COLORS.CASTLE_BASE} />
      </mesh>

      {/* Towers */}
      <mesh position={[-0.35, 0.2, -0.35]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.8, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_BASE} />
      </mesh>
      <mesh position={[0.35, 0.2, -0.35]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.8, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_BASE} />
      </mesh>
      <mesh position={[-0.35, 0.2, 0.35]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.8, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_BASE} />
      </mesh>
      <mesh position={[0.35, 0.2, 0.35]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.8, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_BASE} />
      </mesh>

      {/* Roofs (Cones) */}
      <mesh position={[-0.35, 0.7, -0.35]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_ROOF} />
      </mesh>
      <mesh position={[0.35, 0.7, -0.35]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_ROOF} />
      </mesh>
      <mesh position={[-0.35, 0.7, 0.35]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_ROOF} />
      </mesh>
      <mesh position={[0.35, 0.7, 0.35]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color={COLORS.CASTLE_ROOF} />
      </mesh>

      {/* Flag */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[0.05, 0.6, 0.05]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <mesh position={[0.15, 1, 0]}>
        <planeGeometry args={[0.3, 0.2]} />
        <meshStandardMaterial color={COLORS.CASTLE_ROOF} side={2} />
      </mesh>
    </group>
  );
};

export default Castle;