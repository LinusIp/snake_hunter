import React from 'react';
import { Vector2 } from '../types';
import { COLORS } from '../constants';
import { RoundedBox } from '@react-three/drei';

interface SnakeProps {
  segments: Vector2[];
}

const Snake: React.FC<SnakeProps> = ({ segments }) => {
  return (
    <group>
      {segments.map((pos, index) => {
        const isHead = index === 0;
        const isTail = index === segments.length - 1;
        const [x, z] = pos;
        
        // Determine orientation for smooth spikes
        // Just a simple look: spikes point up
        
        return (
          <group key={`${index}-${x}-${z}`} position={[x, 0, z]}>
            <RoundedBox
              args={[0.9, 0.9, 0.9]} // Width, Height, Depth
              radius={0.15} // Radius of the rounded corners
              smoothness={4} // Smoothness of the rounded corners
              position={[0, 0, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial 
                color={isHead ? COLORS.SNAKE_HEAD : COLORS.SNAKE_BODY} 
                roughness={0.3}
                metalness={0.1}
              />
            </RoundedBox>
            
            {/* Spikes for the body (Hunter style) */}
            {!isHead && (
              <mesh position={[0, 0.5, 0]}>
                <coneGeometry args={[0.15, 0.4, 4]} />
                <meshStandardMaterial color={COLORS.SNAKE_HEAD} />
              </mesh>
            )}
            
            {/* Eyes for the head */}
            {isHead && (
              <>
                <mesh position={[0.25, 0.2, -0.35]}>
                  <sphereGeometry args={[0.1, 16, 16]} />
                  <meshStandardMaterial color="#ff0000" emissive="#550000" />
                </mesh>
                <mesh position={[0.25, 0.2, -0.42]}>
                  <sphereGeometry args={[0.05, 16, 16]} />
                  <meshStandardMaterial color="black" />
                </mesh>

                <mesh position={[-0.25, 0.2, -0.35]}>
                  <sphereGeometry args={[0.1, 16, 16]} />
                  <meshStandardMaterial color="#ff0000" emissive="#550000" />
                </mesh>
                <mesh position={[-0.25, 0.2, -0.42]}>
                  <sphereGeometry args={[0.05, 16, 16]} />
                  <meshStandardMaterial color="black" />
                </mesh>
                
                {/* Snout / Horn */}
                <mesh position={[0, 0.3, -0.2]} rotation={[Math.PI / 4, 0, 0]}>
                   <coneGeometry args={[0.1, 0.3, 4]} />
                   <meshStandardMaterial color={COLORS.SNAKE_BODY} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

export default Snake;