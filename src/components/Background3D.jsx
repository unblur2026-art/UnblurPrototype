import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';

const Background3D = () => {
  const ref = useRef();
  
  useFrame((state) => {
    // Subtle parallax response to mouse movements
    if (ref.current) {
      ref.current.rotation.x = state.mouse.y * 0.05;
      ref.current.rotation.y = state.mouse.x * 0.05;
    }
  });

  return (
    <group ref={ref}>
      <Stars radius={50} depth={50} count={3500} factor={4} saturation={0} fade speed={1.5} />
    </group>
  );
};

export default Background3D;
