import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Line} from '@react-three/drei';
import {C, F} from '../lib/theme';
import {clamp, easeOut, prog, lerp, rng, Key} from '../lib/anim';
import {cue} from '../lib/timeline';
import {Stage, Floor} from '../three/Stage';
import {CameraRig, Dust, GodRay, Label, Tower} from '../three/Kit';
import {Kicker, RevealText, LowerThird, ChapterCard} from '../common/Type';
import {GlassCard, glass} from '../common/Glass';
import {Newspaper} from '../common/Doc';
import {LineChart, ENE} from '../common/Charts';
import {CityScene} from './ScenesA1';

/* 8 — THE MACHINE: shell-entity network */
const ENT: [string, string][] = [['LJM1', 'LJM'], ['LJM2', 'LJM'], ['CHEWCO', 'Chewco'], ['JEDI', 'Chewco'], ['RAPTOR I', 'Raptors'], ['RAPTOR II', 'Raptors'], ['RAPTOR III', 'Raptors'], ['RAPTOR IV', 'Raptors']];
export const A8Machine: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const nodes = useMemo(() => ENT.map(([n, c], i) => { const a = (i / ENT.length) * Math.PI * 2 + 0.3; return {n, at: cue('machine', c === 'LJM' ? 'L J M' : c === 'Chewco' ? 'Chewco' : 'The Raptors') + (i % 4) * 6, p: new THREE.Vector3(Math.cos(a) * 11, 4 + Math.sin(i * 1.7) * 3.5, Math.sin(a) * 11)}; }), []);
  const a = lerp(0.2, 1.3, prog(f, 0, dur, (x) => x));
  const cam: Key = {f, p: [Math.cos(a) * 30, 12 + Math.sin(f / 90) * 2, Math.sin(a) * 30], t: [0, 4, 0], fov: 36};
  const hid = cue('machine', 'They hid');
  return (
    <AbsoluteFill>
      <Stage fog={0.02} bloom={1.3} threshold={0.45} bg="#07050a">
        <CameraRig keys={[cam]} />
        <ambientLight intensity={0.08} />
        <pointLight position={[0, 4, 0]} intensity={200} color={C.amber} decay={1.5} />
        <spotLight position={[0, 40, 0]} angle={0.6} penumbra={1} intensity={1200} decay={1.6} color={C.crimson} />
        <group position={[0, 4, 0]} rotation={[f * 0.004, f * 0.006, 0]}>
          <mesh><boxGeometry args={[3, 3, 3]} /><meshStandardMaterial color="#12151c" metalness={0.9} roughness={0.25} /></mesh>
          <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(3.02, 3.02, 3.02)]} /><lineBasicMaterial color={[4, 2.6, 0.7]} toneMapped={false} /></lineSegments>
        </group>
        <Label text="ENRON" position={[0, 7.6, 0]} scale={5} rotation={[0, -a + Math.PI / 2, 0]} />
        {nodes.map((n, i) => {
          const p = prog(f, n.at, n.at + 20, easeOut);
          if (p <= 0) return null;
          const flowN = 5;
          return (
            <group key={n.n}>
              <mesh position={n.p} scale={p} rotation={[f * 0.01 + i, f * 0.013, 0]}><octahedronGeometry args={[0.9, 0]} /><meshStandardMaterial color="#1a0b10" metalness={0.7} roughness={0.3} emissive={C.red} emissiveIntensity={0.6} /></mesh>
              <Line points={[n.p.toArray(), [0, 4, 0]]} color={C.red} lineWidth={1.4} transparent opacity={0.55 * p} />
              {Array.from({length: flowN}, (_, j) => { const t = ((f - n.at) / 70 + j / flowN) % 1; const q = n.p.clone().lerp(new THREE.Vector3(0, 4, 0), t);
                return <mesh key={j} position={q}><sphereGeometry args={[0.12, 12, 12]} /><meshBasicMaterial color={[4, 1.2, 1]} toneMapped={false} /></mesh>; })}
              <Label text={n.n} position={[n.p.x, n.p.y + 2.0, n.p.z]} scale={6} rotation={[0, -a + Math.PI / 2, 0]} opacity={p} color="#FFD0D0" />
            </group>
          );
        })}
        <Dust count={3000} box={[60, 30, 60]} center={[0, 6, 0]} size={0.08} opacity={0.55} seed={31} color="#ffb0a0" />
        <Floor color="#08060a" />
      </Stage>
      <ChapterCard n={5} title="THE MACHINE" start={4} dur={cue('machine', 'Finance chief') - 6} color={C.red} />
      <LowerThird name="Andrew Fastow" role="Chief Financial Officer" start={cue('machine', 'Andrew')} dur={cue('machine', 'L J M') - cue('machine', 'Andrew') + 40} color={C.red} />
      <GlassCard start={hid - 4} style={{right: 120, top: 600, width: 600}} from="right">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.red}}>OFF THE BOOKS</div>
        {[['Debt moved off balance sheet', 0], ['Losses reported as earnings', 14]].map(([t, d], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, opacity: prog(f, hid + (d as number), hid + (d as number) + 14)}}>
            <div style={{width: 10, height: 10, background: C.red, boxShadow: `0 0 12px ${C.red}`}} />
            <div style={{fontFamily: F.serif, fontSize: 34, color: C.white}}>{t}</div>
          </div>
        ))}
        <div style={{marginTop: 18, height: 30, width: 460 * prog(f, hid + 30, hid + 50, easeOut), background: '#000', border: '1px solid rgba(255,255,255,0.1)'}} />
      </GlassCard>
    </AbsoluteFill>
  );
};

/* 9 — COLLAPSE */
const EVENTS: [string, string, string][] = [['OCT 16', '$618M third-quarter loss', 'In October'], ['NOV 8', 'Five years of profits restated', 'Then it restated'], ['NOV 28', 'Stock falls below $1', 'The stock fell'], ['DEC 2', 'Chapter 11 bankruptcy', 'On December second']];
export const A9Collapse: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const c0 = cue('collapse', 'In October');
  const paper = cue('collapse', 'filed for bankruptcy', -4);
  const cp = prog(f, c0, cue('collapse', 'On December second') + 10, (x) => x);
  const crash = ENE.filter(([x]) => x >= 2000.95);
  const sinkAt = (i: number) => (i < 0 ? prog(f, paper - 30, dur, easeOut) * 0.25 : prog(f, c0 + ((i * 37) % 260), c0 + ((i * 37) % 260) + 90, easeOut) * (0.4 + ((i * 13) % 10) / 20));
  const k = prog(f, 0, dur, (x) => x);
  const np = prog(f, paper, paper + 22, easeOut);
  const price = interpolate(cp, [0, 0.35, 0.7, 1], [33.8, 9, 0.9, 0.26]);
  return (
    <AbsoluteFill>
      <Stage fog={0.02} bloom={1.25} threshold={0.5} bg="#0a0406">
        <CameraRig keys={[{f: 0, p: [-30, 16, 44], t: [0, 14, 0], fov: 32}, {f: dur, p: [-38, 34, 52], t: [0, 8, 0], fov: 32}]} drift={0.15 * k} />
        <CityScene windows={1 - k * 0.9} heroWindows={1 - prog(f, c0, paper, (x) => x) * 0.95} sink={sinkAt} red={1.6} heroEdge={C.red} />
        <Dust count={4000} box={[80, 50, 80]} center={[0, 20, 0]} size={0.11} opacity={0.7} seed={37} fall={0.08} color="#ffb4a0" />
        <GodRay position={[0, 55, -10]} length={50} top={1} bottom={18} opacity={0.1} color="#ff5050" />
      </Stage>
      <AbsoluteFill style={{background: `rgba(120,0,10,${0.12 * k})`, mixBlendMode: 'multiply'}} />
      <ChapterCard n={6} title="THE FALL" start={4} dur={c0 - 8} color={C.red} />
      <div style={{position: 'absolute', left: 130, top: 330, opacity: interpolate(f, [paper - 10, paper + 10], [1, 0.0], clamp)}}>
        {EVENTS.map(([d, t, c], i) => {
          const at = cue('collapse', c);
          const p = prog(f, at, at + 18, easeOut);
          return (
            <div key={d} style={{display: 'flex', alignItems: 'baseline', gap: 26, marginBottom: 26, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
              <div style={{fontFamily: F.mono, fontSize: 26, color: C.red, width: 120}}>{d}</div>
              <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 44, color: C.white}}>{t}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 90, top: 210, ...glass, padding: '26px 30px', opacity: prog(f, c0, c0 + 20) * interpolate(f, [paper - 10, paper + 10], [1, 0.0], clamp)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: 680}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.red}}>ENE · 2001</div>
          <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 64, color: C.white, fontVariantNumeric: 'tabular-nums'}}>${price.toFixed(2)}</div>
        </div>
        <LineChart id="crash" data={crash} xMin={2000.95} xMax={2001.93} yMax={90} w={560} h={300} p={cp} color={C.red} yTicks={[0, 30, 60, 90]} xTicks={[2001]} />
      </div>
      {f >= paper && (
        <AbsoluteFill style={{perspective: 1600, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{transform: `translateY(${lerp(-900, 60, np) - prog(f, paper, dur, (x) => x) * 30}px) rotateX(${lerp(-50, 8, np)}deg) rotateZ(${lerp(-18, -3, np)}deg) scale(${0.56 + prog(f, paper, dur, (x) => x) * 0.06})`}}>
            <Newspaper headline="Enron Files for Bankruptcy" sub="Largest corporate failure in U.S. history leaves employees and investors with nothing" date="MONDAY, DECEMBER 3, 2001" />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 10 — AFTERMATH: shredded strips falling, fates ledger */
const FATES: [string, string, string, string][] = [['20,000', 'Jobs lost', 'Twenty thousand', C.white], ['ARTHUR ANDERSEN', 'Auditor · collapsed after shredding documents', 'Arthur Andersen', C.amber], ['JEFFREY SKILLING', 'Sentenced to 24 years', 'Skilling got', C.white], ['KENNETH LAY', 'Died in 2006, before sentencing', 'Ken Lay died', C.dim]];
export const A10After: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const strips = useMemo(() => { const r = rng(41); return Array.from({length: 700}, () => ({x: (r() - 0.5) * 50, y: r() * 40, z: (r() - 0.5) * 40, s: 0.5 + r(), ph: r() * 6})); }, []);
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 2.2), new THREE.MeshStandardMaterial({color: '#e7e0cf', roughness: 0.8, side: THREE.DoubleSide, emissive: '#2a2a2a'}), strips.length); m.frustumCulled = false; return m; }, [strips]);
  const d = useMemo(() => new THREE.Object3D(), []);
  strips.forEach((s, i) => {
    const y = ((s.y - f * 0.03 * s.s) % 40 + 40) % 40 - 4;
    d.position.set(s.x + Math.sin(f / 40 + s.ph) * 0.6, y, s.z); d.rotation.set(Math.sin(f / 30 + s.ph) * 0.6, f * 0.02 * s.s + s.ph, Math.cos(f / 35 + s.ph) * 0.4); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return (
    <AbsoluteFill>
      <Stage fog={0.03} bloom={0.9} threshold={0.6} bg="#04080b">
        <CameraRig keys={[{f: 0, p: [-8, 6, 30], t: [2, 9, 0], fov: 36}, {f: dur, p: [-2, 8, 22], t: [3, 10, 0], fov: 34}]} />
        <ambientLight intensity={0.12} color="#9fd8ff" />
        <spotLight position={[0, 40, 10]} angle={0.5} penumbra={1} intensity={1100} decay={1.6} color="#bfe9ff" />
        <pointLight position={[10, 4, 6]} intensity={80} color={C.teal} decay={1.5} />
        <primitive object={mesh} />
        {[[-12, -8], [9, -14], [-4, -20], [16, -4]].map(([x, z], i) => <Tower key={i} pos={[x, 0, z]} size={[4, 3 + i * 1.5, 4]} seed={i + 2} lit={0} windows={0} />)}
        <GodRay position={[0, 30, 4]} length={36} top={0.8} bottom={12} opacity={0.12} color="#cfefff" />
        <Dust count={2500} box={[50, 30, 40]} center={[0, 10, 0]} size={0.07} opacity={0.5} seed={43} color="#cfefff" />
        <Floor color="#05080b" mirror={0.5} />
      </Stage>
      <ChapterCard n={7} title="THE AFTERMATH" start={4} dur={cue('aftermath', 'Twenty') + 4} color={C.teal} />
      <div style={{position: 'absolute', right: 120, top: 250, width: 820}}>
        {FATES.map(([a, b, c, col], i) => {
          const at = cue('aftermath', c, -4);
          const p = prog(f, at, at + 22, easeOut);
          return (
            <div key={a} style={{borderTop: `1px solid rgba(245,247,250,${0.25 * p})`, padding: '22px 0', opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
              <div style={{fontFamily: i === 0 ? F.serif : F.display, fontWeight: i === 0 ? 800 : 400, fontSize: i === 0 ? 96 : 62, letterSpacing: i === 0 ? 0 : 4, color: col, lineHeight: 1}}>{a}</div>
              <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 22, letterSpacing: 4, color: C.dim, marginTop: 6, textTransform: 'uppercase'}}>{b}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 11 — EPILOGUE */
export const A11Epilogue: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = prog(f, 0, dur, (x) => x);
  const q = cue('epilogue', 'It was about');
  const end = dur - 80;
  return (
    <AbsoluteFill>
      <Stage fog={0.012} bloom={1.1} threshold={0.55}>
        <CameraRig keys={[{f: 0, p: [20, 30, 40], t: [0, 20, 0], fov: 30}, {f: dur, p: [70, 90, 140], t: [0, 10, 0], fov: 30}]} />
        <CityScene seed={11} n={110} windows={0.7} heroWindows={0.25} red={0.8} />
        <Dust count={3000} box={[120, 60, 120]} center={[0, 25, 0]} size={0.12} opacity={0.5} seed={47} />
      </Stage>
      <div style={{position: 'absolute', left: 130, top: 170}}>
        <Kicker text="Sarbanes–Oxley Act · 2002" start={cue('epilogue', 'Congress')} size={18} out={q - 20} />
        <div style={{marginTop: 16}}><RevealText text="New rules. New signatures." start={cue('epilogue', 'New rules')} size={64} out={q - 20} /></div>
      </div>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <RevealText text="When the story matters more than the truth." start={q} size={78} italic weight={500} align="center" stagger={5} out={end - 10} style={{maxWidth: 1300}} glow="0 0 40px rgba(0,0,0,0.8)" />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: prog(f, end, end + 20) * interpolate(f, [dur - 25, dur - 2], [1, 0], clamp)}}>
        <div style={{fontFamily: F.display, fontSize: 120, letterSpacing: 30, color: C.white, marginRight: -30}}>NIGHT MARKET</div>
        <div style={{height: 2, width: 420 * prog(f, end + 6, end + 40, easeOut), background: C.amber, marginTop: 6, boxShadow: `0 0 16px ${C.amber}`}} />
        <div style={{marginTop: 22, fontFamily: F.sans, fontSize: 18, letterSpacing: 8, color: C.dim}}>ENRON · 1985 — 2001</div>
      </AbsoluteFill>
      <div style={{opacity: k}} />
    </AbsoluteFill>
  );
};
