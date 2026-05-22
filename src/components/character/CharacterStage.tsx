import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Text, Float } from '@react-three/drei';
import { Avatar } from './Avatar';
import { VisemeFrame } from '../../services/voiceService';

interface CharacterStageProps {
  visemes: VisemeFrame[];
  isSpeaking: boolean;
  expression: 'happy' | 'sad' | 'angry' | 'neutral';
  background: 'desert' | 'city' | 'house' | 'mosque';
}

export const CharacterStage: React.FC<CharacterStageProps> = ({ 
  visemes, 
  isSpeaking, 
  expression,
  background
}) => {
  const getBackgroundColor = () => {
    switch (background) {
      case 'desert': return '#e2c08d';
      case 'city': return '#1a1a2e';
      case 'house': return '#4a3f35';
      case 'mosque': return '#2c3e50';
      default: return '#000000';
    }
  };

  return (
    <div className="w-full h-full relative bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      <Canvas shadows camera={{ position: [0, 0, 5], fov: 40 }}>
        <color attach="background" args={[getBackgroundColor()]} />
        <fog attach="fog" args={[getBackgroundColor(), 10, 20]} />
        
        <Suspense fallback={<Text position={[0, 0, 0]} color="white">Loading Avatar...</Text>}>
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          
          <Avatar 
            visemes={visemes} 
            isSpeaking={isSpeaking} 
            expression={expression}
          />
          
          {/* Background Elements */}
          {background === 'desert' && (
            <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
               <mesh position={[2, -1, -2]}>
                  <sphereGeometry args={[0.5, 32, 32]} />
                  <meshStandardMaterial color="#d4af37" />
               </mesh>
            </Float>
          )}

          <ContactShadows resolution={1024} scale={10} blur={2} opacity={0.25} far={10} color="#000000" />
          <Environment preset="city" />
          <OrbitControls 
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>
      
      {/* HUD Info */}
      <div className="absolute top-6 left-6 flex flex-col gap-1">
        <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-zinc-600'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest text-white/70">
                {isSpeaking ? 'Live_Transmission' : 'Idle_Standby'}
            </span>
        </div>
      </div>
    </div>
  );
};
