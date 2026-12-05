import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Key, camAt, rng} from '../lib/anim';

/* ---------- camera ---------- */
export const CameraRig: React.FC<{keys: Key[]; drift?: number}> = ({keys, drift = 0.04}) => {
  const f = useCurrentFrame();
  const {camera} = useThree();
  const c = camAt(f, keys);
  const dx = drift * Math.sin(f / 47) + drift * 0.5 * Math.sin(f / 13.3), dy = drift * Math.cos(f / 61) * 0.8;
  camera.position.set(c.p[0] + dx, c.p[1] + dy, c.p[2]);
  camera.lookAt(c.t[0] + dx * 0.5, c.t[1] + dy * 0.5, c.t[2]);
  const pc = camera as THREE.PerspectiveCamera;
  if (pc.fov !== (c.fov ?? 35)) { pc.fov = c.fov ?? 35; }
  pc.updateProjectionMatrix();
  return null;
};

/* ---------- textures ---------- */
let _sprite: THREE.Texture | null = null;
export const spriteTex = () => {
  if (_sprite) return _sprite;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _sprite = new THREE.CanvasTexture(c); return _sprite;
};
const _win: Record<string, THREE.Texture> = {};
/** Procedural office-window emissive texture */
export const windowTex = (seed = 1, lit = 0.35, warm = true) => {
  const k = `${seed}-${lit}-${warm}`; if (_win[k]) return _win[k];
  const r = rng(seed); const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512);
  const cols = 8, rows = 32;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (r() > lit) continue;
    const v = 0.35 + 0.65 * r();
    g.fillStyle = warm ? `rgba(255,${Math.floor(170 + 60 * r())},${Math.floor(90 + 60 * r())},${v})` : `rgba(${Math.floor(150 + 60 * r())},220,255,${v})`;
    g.fillRect(x * 32 + 5, y * 16 + 4, 22, 9);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; _win[k] = t; return t;
};

/** Text label texture drawn after fonts are ready */
export const useTextTexture = (text: string, opts: {font?: string; size?: number; color?: string; w?: number; h?: number; align?: CanvasTextAlign; sub?: string; subColor?: string}) => {
  const {font = 'Bebas', size = 96, color = '#F5F7FA', w = 1024, h = 256, align = 'center', sub, subColor = '#FFC23D'} = opts;
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  const [handle] = useState(() => delayRender(`label ${text}`));
  useEffect(() => {
    let done = false;
    Promise.all([document.fonts.load(`400 ${size}px ${font}`), document.fonts.load(`500 40px Inter`)]).then(() => {
      if (done) return;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
      g.fillStyle = color; g.font = `400 ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
      const x = align === 'center' ? w / 2 : align === 'left' ? 10 : w - 10;
      g.fillText(text, x, sub ? h * 0.38 : h / 2);
      if (sub) { g.fillStyle = subColor; g.font = `500 ${Math.round(size * 0.34)}px Inter`; g.fillText(sub, x, h * 0.78); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setTex(t); continueRender(handle);
    });
    return () => { done = true; };
  }, []); // eslint-disable-line
  return tex;
};

export const Label: React.FC<{text: string; sub?: string; position: [number, number, number]; scale?: number; rotation?: [number, number, number]; opacity?: number; font?: string; color?: string; glow?: number}> = ({text, sub, position, scale = 4, rotation = [0, 0, 0], opacity = 1, font, color, glow = 1}) => {
  const tex = useTextTexture(text, {font, color, sub});
  if (!tex) return null;
  return (
    <mesh position={position} rotation={rotation} scale={[scale, scale / 4, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} color={new THREE.Color(glow, glow, glow)} />
    </mesh>
  );
};

/* ---------- dust / particles ---------- */
export const Dust: React.FC<{count?: number; box?: [number, number, number]; center?: [number, number, number]; color?: string; size?: number; seed?: number; opacity?: number; fall?: number; speed?: number}> = ({count = 3000, box = [40, 20, 40], center = [0, 8, 0], color = '#ffd9a0', size = 0.07, seed = 1, opacity = 0.8, fall = 0, speed = 1}) => {
  const f = useCurrentFrame();
  const base = useMemo(() => { const r = rng(seed); const a = new Float32Array(count * 4); for (let i = 0; i < count; i++) { a[i * 4] = (r() - 0.5) * box[0]; a[i * 4 + 1] = (r() - 0.5) * box[1]; a[i * 4 + 2] = (r() - 0.5) * box[2]; a[i * 4 + 3] = r() * 100; } return a; }, [count, seed]); // eslint-disable-line
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3)); return g; }, [count]);
  const p = geo.attributes.position.array as Float32Array;
  const t = f * speed;
  for (let i = 0; i < count; i++) {
    const ph = base[i * 4 + 3];
    let y = base[i * 4 + 1] + Math.sin(t * 0.013 + ph) * 0.5 - fall * t * (0.6 + (ph % 1));
    y = ((((y + box[1] / 2) % box[1]) + box[1]) % box[1]) - box[1] / 2;
    p[i * 3] = center[0] + base[i * 4] + Math.sin(t * 0.008 + ph * 1.7) * 0.8 + t * 0.004;
    p[i * 3 + 1] = center[1] + y;
    p[i * 3 + 2] = center[2] + base[i * 4 + 2] + Math.cos(t * 0.01 + ph) * 0.6;
  }
  geo.attributes.position.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={spriteTex()} size={size} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} color={color} opacity={opacity} />
    </points>
  );
};

/* ---------- fake volumetric light cone ---------- */
const rayVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const rayFS = `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vec3 n=vN+vec3(1e-5); vec3 v=vV+vec3(1e-5); float d=clamp(abs(dot(normalize(n),normalize(v))),0.0,1.0); float al=clamp(vUv.y,0.0,1.0); float a=clamp(d*d*al*al*uOpacity,0.0,1.0); gl_FragColor=vec4(clamp(uColor,0.0,4.0)*a, a); }`;
export const GodRay: React.FC<{position: [number, number, number]; rotation?: [number, number, number]; length?: number; top?: number; bottom?: number; color?: string; opacity?: number}> = ({position, rotation = [0, 0, 0], length = 30, top = 0.6, bottom = 6, color = '#ffcf8a', opacity = 0.25}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: rayVS, fragmentShader: rayFS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, premultipliedAlpha: true,
    uniforms: {uColor: {value: new THREE.Color(color)}, uOpacity: {value: opacity}}}), [color]); // eslint-disable-line
  mat.uniforms.uOpacity.value = opacity;
  if (process.env.REMOTION_NORAY === '1') return null;
  return (
    <mesh position={position} rotation={rotation} material={mat}>
      <cylinderGeometry args={[top, bottom, length, 48, 1, true]} />
    </mesh>
  );
};

/* ---------- architecture ---------- */
export const Tower: React.FC<{pos: [number, number, number]; size: [number, number, number]; seed?: number; lit?: number; windows?: number; edge?: string; edgeI?: number; sink?: number; color?: string; warm?: boolean; tilt?: number}> = ({pos, size, seed = 1, lit = 0.3, windows = 1, edge, edgeI = 3, sink = 0, color = '#0c1018', warm = true, tilt = 0}) => {
  const [w, h, d] = size;
  const tex = useMemo(() => { const t = windowTex(seed % 7, lit, warm).clone(); t.repeat.set(Math.max(1, Math.round(w / 2.2)), Math.max(1, Math.round(h / 9))); t.needsUpdate = true; return t; }, [w, h, seed, lit, warm]);
  const y = pos[1] + h / 2 - sink * h;
  const ec = useMemo(() => edge ? new THREE.Color(edge).multiplyScalar(edgeI) : null, [edge, edgeI]);
  return (
    <group position={[pos[0], y, pos[2]]} rotation={[tilt * 0.3, 0, tilt]}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.3} emissive={'#ffffff'} emissiveMap={tex} emissiveIntensity={windows * 1.4} />
      </mesh>
      {ec && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[(sx * w) / 2, 0, (sz * d) / 2]}>
          <boxGeometry args={[0.05, h, 0.05]} />
          <meshBasicMaterial color={ec} toneMapped={false} />
        </mesh>
      ))}
      {ec && <mesh position={[0, h / 2 + 0.02, 0]}><boxGeometry args={[w * 1.001, 0.05, d * 1.001]} /><meshBasicMaterial color={ec} toneMapped={false} /></mesh>}
    </group>
  );
};

export type TowerSpec = {pos: [number, number, number]; size: [number, number, number]; seed: number; lit: number};
export const makeCity = (seed: number, n: number, rMin: number, rMax: number, hMin = 6, hMax = 30): TowerSpec[] => {
  const r = rng(seed); const out: TowerSpec[] = [];
  let tries = 0;
  while (out.length < n && tries < n * 20) {
    tries++;
    const a = r() * Math.PI * 2, rad = rMin + Math.sqrt(r()) * (rMax - rMin);
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const w = 2 + r() * 3.5, d = 2 + r() * 3.5;
    if (out.some((o) => Math.abs(o.pos[0] - x) < (o.size[0] + w) / 2 + 0.8 && Math.abs(o.pos[2] - z) < (o.size[2] + d) / 2 + 0.8)) continue;
    const h = hMin + Math.pow(r(), 1.8) * (hMax - hMin) * (1 - rad / (rMax * 1.6));
    out.push({pos: [x, 0, z], size: [w, h, d], seed: Math.floor(r() * 1000), lit: 0.12 + r() * 0.3});
  }
  return out;
};

/* ---------- 3D line ribbon chart ---------- */
export const Ribbon: React.FC<{pts: THREE.Vector3[]; progress: number; color?: string; radius?: number; intensity?: number}> = ({pts, progress, color = '#FFC23D', radius = 0.12, intensity = 2.5}) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts, false, 'centripetal'), [pts]);
  const TS = 800, RS = 10;
  const geo = useMemo(() => new THREE.TubeGeometry(curve, TS, radius, RS, false), [curve, radius]);
  const per = RS * 6;
  geo.setDrawRange(0, Math.floor(TS * Math.max(0, Math.min(1, progress))) * per);
  const head = curve.getPointAt(Math.max(0.0001, Math.min(1, progress)));
  const col = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity]);
  return (
    <group>
      <mesh geometry={geo}><meshBasicMaterial color={col} toneMapped={false} /></mesh>
      <mesh position={head}><sphereGeometry args={[radius * 3, 24, 24]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
      <pointLight position={head} color={color} intensity={30} distance={14} decay={2} />
    </group>
  );
};
export const curvePoint = (pts: THREE.Vector3[], p: number) => new THREE.CatmullRomCurve3(pts, false, 'centripetal').getPointAt(Math.max(0.0001, Math.min(1, p)));
