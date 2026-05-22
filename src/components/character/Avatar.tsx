import React, { useRef, useEffect, useState } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisemeFrame } from '../../services/voiceService';

interface AvatarProps {
  visemes: VisemeFrame[];
  isSpeaking: boolean;
  expression: 'happy' | 'sad' | 'angry' | 'neutral';
  modelUrl?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ 
  visemes, 
  isSpeaking, 
  expression,
  modelUrl = 'https://models.readyplayer.me/64f1a6abd4205566f1039757.glb' // Standard RPM Avatar
}) => {
  const { scene, animations } = useGLTF(modelUrl);
  const { actions } = useAnimations(animations, scene);
  const headRef = useRef<THREE.Group>(null);
  const startTime = useRef<number>(0);
  const [currentViseme, setCurrentViseme] = useState<string>('sil');

  // Initial expressions and animations
  useEffect(() => {
    if (actions['Idle']) {
      actions['Idle'].fadeIn(0.5).play();
    }
  }, [actions]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime() * 1000;
    
    // Idle movement (breathing, subtle head tilt)
    if (scene) {
      scene.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.05;
      scene.position.y = Math.sin(state.clock.getElapsedTime() * 2) * 0.005;
    }

    if (isSpeaking && visemes.length > 0) {
      if (startTime.current === 0) startTime.current = time;
      const elapsed = time - startTime.current;
      
      const current = visemes.find(v => v.time >= elapsed);
      if (current) {
        // Apply morph targets for lip sync
        // Mapping visemes to standard morph target names
        scene.traverse((child) => {
          if (child instanceof THREE.Mesh && child.morphTargetDictionary) {
            const index = child.morphTargetDictionary['viseme_aa']; // Simplified mapping
            if (index !== undefined) {
              // Smoothly interpolate morph target
              child.morphTargetInfluences![index] = THREE.MathUtils.lerp(
                child.morphTargetInfluences![index],
                current.viseme === 'AA' ? 1.0 : 0.0,
                0.2
              );
            }
            
            // Other vowels/consonants...
            ['viseme_O', 'viseme_U', 'viseme_I', 'viseme_S'].forEach(v => {
               const idx = child.morphTargetDictionary![v];
               if (idx !== undefined) {
                 child.morphTargetInfluences![idx] = THREE.MathUtils.lerp(
                   child.morphTargetInfluences![idx],
                   current.viseme.toLowerCase() === v.replace('viseme_', '').toLowerCase() ? 0.8 : 0.0,
                   0.2
                 );
               }
            });
          }
        });
      }
    } else {
      startTime.current = 0;
      // Reset morph targets
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.morphTargetInfluences) {
          child.morphTargetInfluences.fill(0);
        }
      });
    }

    // Apply facial expressions
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.morphTargetDictionary) {
        const happyIdx = child.morphTargetDictionary['browInnerUp'];
        const sadIdx = child.morphTargetDictionary['mouthPucker'];
        const angryIdx = child.morphTargetDictionary['eyeSquintLeft'];
        
        if (happyIdx !== undefined) child.morphTargetInfluences![happyIdx] = THREE.MathUtils.lerp(child.morphTargetInfluences![happyIdx], expression === 'happy' ? 0.8 : 0, 0.1);
        if (sadIdx !== undefined) child.morphTargetInfluences![sadIdx] = THREE.MathUtils.lerp(child.morphTargetInfluences![sadIdx], expression === 'sad' ? 0.8 : 0, 0.1);
        if (angryIdx !== undefined) child.morphTargetInfluences![angryIdx] = THREE.MathUtils.lerp(child.morphTargetInfluences![angryIdx], expression === 'angry' ? 0.8 : 0, 0.1);
      }
    });

    // Blinking logic
    const blinkVal = Math.sin(state.clock.getElapsedTime() * 10) > 0.98 ? 1 : 0;
    scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.morphTargetDictionary) {
            const eyeBlinkLeft = child.morphTargetDictionary['eyeBlinkLeft'];
            const eyeBlinkRight = child.morphTargetDictionary['eyeBlinkRight'];
            if (eyeBlinkLeft !== undefined) child.morphTargetInfluences![eyeBlinkLeft] = THREE.MathUtils.lerp(child.morphTargetInfluences![eyeBlinkLeft], blinkVal, 0.5);
            if (eyeBlinkRight !== undefined) child.morphTargetInfluences![eyeBlinkRight] = THREE.MathUtils.lerp(child.morphTargetInfluences![eyeBlinkRight], blinkVal, 0.5);
        }
    });
  });

  return <primitive object={scene} scale={2} position={[0, -2, 0]} />;
};

// Preload the model
useGLTF.preload('https://models.readyplayer.me/64f1a6abd4205566f1039757.glb');
