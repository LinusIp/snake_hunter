import React, { useMemo } from 'react';
import { COLORS, GRID_SIZE, CELL_SIZE } from '../constants';

const Floor: React.FC = () => {
  const gridHelperArgs = useMemo<[number, number, number, number]>(() => {
    const size = (GRID_SIZE * 2 + 1) * CELL_SIZE;
    const divisions = GRID_SIZE * 2 + 1;
    return [size, divisions, parseInt(COLORS.GRID_LINES.replace('#', '0x')), parseInt(COLORS.GRID_LINES.replace('#', '0x'))];
  }, []);

  return (
    <group position={[0, -0.5, 0]}>
      {/* Base plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[(GRID_SIZE * 2 + 5) * CELL_SIZE, (GRID_SIZE * 2 + 5) * CELL_SIZE]} />
        <meshStandardMaterial color={COLORS.GRID_FLOOR} roughness={0.8} />
      </mesh>
      
      {/* Grid lines */}
      <gridHelper args={gridHelperArgs} />
    </group>
  );
};

export default Floor;
