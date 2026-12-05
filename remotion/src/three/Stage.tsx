import React, {useEffect} from 'react';
import {useCurrentFrame, useDelayRender} from 'remotion';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, ChromaticAberration, DepthOfField} from '@react-three/postprocessing';
import {MeshReflectorMaterial} from '@react-three/drei';

/** Post-processing passes are attached after R3F's first advance; re-advance once per frame after mount so the composer output is what gets captured. */
const ReAdvance: React.FC = () => {
  const frame = useCurrentFrame();
  const {advance} = useThree();
  const {delayRender, continueRender} = useDelayRender();
  useEffect(() => {
    const h = delayRender('re-advance composer');
    let done = false; let id2 = 0;
    const fin = () => { if (!done) { done = true; continueRender(h); } };
    const id = requestAnimationFrame(() => { id2 = requestAnimationFrame(() => { advance(performance.now()); fin(); }); });
    return () => { cancelAnimationFrame(id); cancelAnimationFrame(id2); fin(); };
  }, [frame]); // eslint-disable-line
  return null;
};
const Exposure: React.FC<{v: number}> = ({v}) => { const {gl} = useThree(); gl.toneMappingExposure = v; return null; };
const CA = new THREE.Vector2(0.0007, 0.0005);

export type DoF = {target: [number, number, number]; range: number; bokeh: number; focal?: number};
export const Stage: React.FC<{children: React.ReactNode; bg?: string; fog?: number; bloom?: number; threshold?: number; exposure?: number; post?: boolean; dof?: DoF}> = ({children, bg = '#05070b', fog = 0.018, bloom = 0.9, threshold = 0.6, exposure = 1.0, post: postIn = true, dof}) => { const post = postIn && process.env.REMOTION_POST !== '0'; return (
  <ThreeCanvas width={1920} height={1080} dpr={1} linear={false} flat={false}
    gl={{antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true}}
    camera={{fov: 35, near: 0.1, far: 800, position: [0, 5, 30]}}>
    <Exposure v={exposure} />
    {post && <ReAdvance />}
    <color attach="background" args={[bg]} />
    <fogExp2 attach="fog" args={[bg, fog]} />
    {children}
    {post && dof && (
      <EffectComposer multisampling={4}>
        <DepthOfField target={dof.target} worldFocusRange={dof.range} focalLength={dof.focal ?? 0.1} bokehScale={dof.bokeh} />
        <Bloom mipmapBlur intensity={bloom} luminanceThreshold={threshold} luminanceSmoothing={0.25} />
        <ChromaticAberration offset={CA} radialModulation={false} modulationOffset={0} />
      </EffectComposer>
    )}
    {post && !dof && (
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={bloom} luminanceThreshold={threshold} luminanceSmoothing={0.25} />
        <ChromaticAberration offset={CA} radialModulation={false} modulationOffset={0} />
      </EffectComposer>
    )}
  </ThreeCanvas>
); };

export const Floor: React.FC<{color?: string; mirror?: number; y?: number; size?: number}> = ({color = '#07090e', mirror = 0.7, y = 0, size = 600}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <planeGeometry args={[size, size]} />
    <MeshReflectorMaterial blur={[300, 90]} resolution={1024} mixBlur={1} mixStrength={2.4} roughness={0.9} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4}
      color={color} metalness={0.55} mirror={mirror} />
  </mesh>
);
