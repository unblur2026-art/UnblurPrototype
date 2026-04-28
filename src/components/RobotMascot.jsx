import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

const RobotMascot = ({ isThinking = false }) => {
  const group = useRef();

  // Make the robot slowly rotate and wobble
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speedMultiplier = isThinking ? 3 : 1;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.5 * speedMultiplier) * 0.2;
      group.current.rotation.z = Math.cos(t * 0.3 * speedMultiplier) * 0.05;

      // Scanning animation for the magnifying glass group
      const scanGroup = group.current.getObjectByName('scanner');
      if (scanGroup) {
        scanGroup.rotation.z = Math.sin(t * 2 * speedMultiplier) * 0.2;
      }
    }
  });

  return (
    <Float
      speed={isThinking ? 5 : 2.5}
      rotationIntensity={isThinking ? 1 : 0.5}
      floatIntensity={isThinking ? 3 : 2}
      floatingRange={[-0.3, 0.3]}
    >
      <group ref={group} scale={1.2}>
        {/* Head/Body Capsule */}
        <mesh position={[0, 0, 0]}>
          <capsuleGeometry args={[0.5, 0.8, 32, 32]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.1}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
            emissive={isThinking ? "#ff00ff" : "#000000"}
            emissiveIntensity={isThinking ? 0.2 : 0}
          />
        </mesh>

        {/* Face Display (Black Visor) */}
        <mesh position={[0, 0.3, 0.45]} rotation={[-0.1, 0, 0]}>
          <capsuleGeometry args={[0.3, 0.2, 32, 32]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#000000" roughness={0.1} />
        </mesh>

        {/* Glowing Eyes */}
        <mesh position={[-0.12, 0.3, 0.58]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color={isThinking ? "#ff00ff" : "#00d8ff"} />
        </mesh>
        <mesh position={[0.12, 0.3, 0.58]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color={isThinking ? "#ff00ff" : "#00d8ff"} />
        </mesh>

        {/* Hovering arms */}
        <mesh position={[-0.6, -0.2, 0]} rotation={[0, 0, -0.2]}>
          <capsuleGeometry args={[0.12, 0.5, 16, 16]} />
          <meshPhysicalMaterial color="#ffffff" metalness={0.1} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh position={[0.6, -0.2, 0]} rotation={[0, 0, 0.2]}>
          <capsuleGeometry args={[0.12, 0.5, 16, 16]} />
          <meshPhysicalMaterial color="#ffffff" metalness={0.1} roughness={0.2} clearcoat={1} />
        </mesh>

        {/* Magnifying Glass Hold (Right Arm) */}
        <group name="scanner" position={[0.6, -0.4, 0.3]} rotation={[Math.PI / 4, 0, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
            <meshStandardMaterial color="#555555" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <torusGeometry args={[0.15, 0.02, 16, 32]} />
            <meshStandardMaterial color="#aaaaaa" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.01, 32]} />
            <meshPhysicalMaterial color={isThinking ? "#ff00ff" : "#00d8ff"} transmission={0.9} opacity={0.6} transparent roughness={0} ior={1.5} />
          </mesh>
        </group>
      </group>
    </Float>
  );
};

export default RobotMascot;
