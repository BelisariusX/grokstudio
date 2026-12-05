import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Line} from '@react-three/drei';
import {C, F} from '../lib/theme';
import {clamp, easeOut, prog, lerp, rng} from '../lib/anim';
import {cue} from '../lib/timeline';
import {Stage, Floor} from '../three/Stage';
import {CameraRig, Dust, GodRay, Label, Ribbon, Tower} from '../three/Kit';
import {Kicker, RevealText, LowerThird, ChapterCard, Counter} from '../common/Type';
import {GlassCard} from '../common/Glass';
import {Memo} from '../common/Doc';
import {Heartbeat, ENE, REVENUE} from '../common/Charts';

/* 4 — RISE: 3D revenue barscape */
export const A4Rise: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const g0 = cue('rise', 'Revenue climbed');
  const field = useMemo(() => { const r = rng(21); return Array.from({length: 160}, () => ({x: (r() - 0.5) * 120, z: -20 - r() * 80, h: 1 + r() * 9, ph: r() * 6})); }, []);
  const fort = cue('rise', 'Fortune');
  return (
    <AbsoluteFill>
      <Stage fog={0.016} bloom={1.15} threshold={0.55}>
        <CameraRig keys={[{f: 0, p: [-26, 5, 30], t: [0, 8, -2], fov: 34}, {f: dur, p: [16, 9, 30], t: [4, 12, -2], fov: 32}]} />
        <ambientLight intensity={0.07} />
        <directionalLight position={[-20, 30, 20]} intensity={0.6} color="#a9bbff" />
        <spotLight position={[0, 45, 20]} angle={0.6} penumbra={1} intensity={1500} decay={1.6} color="#ffd9a8" />
        {REVENUE.map(([y, v], i) => {
          const p = prog(f, g0 + i * 14, g0 + i * 14 + 40, easeOut);
          const h = Math.max(0.05, (v / 100.8) * 26 * p);
          const x = -10 + i * 5;
          const hot = i === 4;
          return (
            <group key={y} position={[x, 0, 0]}>
              <mesh position={[0, h / 2, 0]}><boxGeometry args={[3, h, 3]} /><meshStandardMaterial color="#121722" metalness={0.9} roughness={0.25} emissive={hot ? '#3a2200' : '#000'} /></mesh>
              <mesh position={[0, h + 0.06, 0]}><boxGeometry args={[3.02, 0.12, 3.02]} /><meshBasicMaterial color={hot ? [4, 2.5, 0.6] : [2.2, 1.6, 0.7]} toneMapped={false} /></mesh>
              {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([a, b], j) => <mesh key={j} position={[a, h / 2, b]}><boxGeometry args={[0.04, h, 0.04]} /><meshBasicMaterial color={[1.6, 1.1, 0.4]} toneMapped={false} /></mesh>)}
              <Label text={String(y)} sub={`$${v}B`} position={[0, -0.01 + 0.02, 3.4]} rotation={[-Math.PI / 2, 0, 0]} scale={4.4} opacity={prog(f, g0 + i * 14, g0 + i * 14 + 20)} />
            </group>
          );
        })}
        {field.map((b, i) => {
          const h = b.h * (0.6 + 0.4 * Math.sin(f / 30 + b.ph));
          return <mesh key={i} position={[b.x, h / 2, b.z]}><boxGeometry args={[1.6, h, 1.6]} /><meshStandardMaterial color="#0c1018" metalness={0.8} roughness={0.4} emissive={C.teal} emissiveIntensity={0.05 + 0.08 * Math.max(0, Math.sin(f / 30 + b.ph))} /></mesh>;
        })}
        <GodRay position={[0, 40, 0]} length={44} top={1} bottom={16} opacity={0.08} />
        <Dust count={3000} box={[80, 30, 60]} center={[0, 12, -10]} size={0.08} opacity={0.6} seed={9} />
        <Floor />
      </Stage>
      <ChapterCard n={3} title="THE RISE" start={4} dur={g0 - 10} />
      <div style={{position: 'absolute', left: 130, top: 170, opacity: prog(f, g0, g0 + 15) * interpolate(f, [fort - 10, fort + 5], [1, 0.35], clamp)}}>
        <Kicker text="Annual revenue" start={g0} size={18} />
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 150, color: C.white, lineHeight: 1.05, marginTop: 6}}>
          <Counter from={13.3} to={100.8} start={g0 + 10} dur={110} fmt={(n) => `$${n.toFixed(1)}B`} />
        </div>
        <div style={{fontFamily: F.mono, fontSize: 22, color: C.dim, letterSpacing: 3}}>1996 → 2000 · ×7.6</div>
      </div>
      <GlassCard start={fort - 4} style={{right: 120, top: 640, width: 640}} from="right">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 18, letterSpacing: 6, color: C.amber}}>FORTUNE MAGAZINE</div>
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 40, color: C.white, marginTop: 8, lineHeight: 1.15}}>“America’s Most Innovative Company”</div>
        <div style={{display: 'flex', gap: 12, marginTop: 22}}>
          {[1996, 1997, 1998, 1999, 2000, 2001].map((y, i) => {
            const p = prog(f, fort + 10 + i * 8, fort + 22 + i * 8, easeOut);
            return <div key={y} style={{flex: 1, textAlign: 'center', padding: '10px 0', borderRadius: 8, border: `1px solid rgba(255,194,61,${0.2 + 0.6 * p})`,
              background: `rgba(255,194,61,${0.18 * p})`, fontFamily: F.mono, fontSize: 20, color: p > 0.5 ? C.white : C.dim}}>{y}</div>;
          })}
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

/* 5 — STOCK: 3D ribbon chart to the peak */
export const A5Stock: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const data = ENE.filter(([x]) => x <= 2000.66);
  const pts = useMemo(() => data.map(([x, y]) => new THREE.Vector3((x - 1997) * 14, 0.4 + (y / 91) * 18, 0)), []); // eslint-disable-line
  const peakAt = cue('stock', 'ninety dollars', 10);
  const p = prog(f, 6, peakAt, (x) => Math.pow(x, 1.2));
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts, false, 'centripetal'), [pts]);
  const head = curve.getPointAt(Math.max(0.0001, Math.min(1, p)));
  const price = (head.y - 0.4) / 18 * 91;
  const k = prog(f, 0, dur, (x) => x);
  const gridLines = [20, 40, 60, 80];
  return (
    <AbsoluteFill>
      <Stage fog={0.02} bloom={1.25} threshold={0.5}>
        <CameraRig keys={[{f: 0, p: [head.x - 14, head.y + 4, 22], t: [head.x + 4, head.y, 0], fov: 36}]} drift={0.08} />
        <ambientLight intensity={0.05} />
        <Ribbon pts={pts} progress={p} />
        {gridLines.map((g) => (
          <group key={g}>
            <Line points={[[-5, 0.4 + (g / 91) * 18, -0.5], [60, 0.4 + (g / 91) * 18, -0.5]]} color="#3b4252" lineWidth={1} dashed dashSize={0.6} gapSize={0.6} transparent opacity={0.6} />
            <Label text={`$${g}`} position={[head.x - 9, 0.4 + (g / 91) * 18 + 0.5, -0.5]} scale={3} opacity={0.5} font="PlexMono" />
          </group>
        ))}
        {[1997, 1998, 1999, 2000].map((y) => <Label key={y} text={String(y)} position={[(y - 1997) * 14, -0.2, 1.2]} rotation={[-Math.PI / 2.4, 0, 0]} scale={4} opacity={0.6} />)}
        <gridHelper args={[200, 100, '#1b2230', '#11161f']} position={[30, 0, 0]} />
        <Dust count={2500} box={[90, 30, 30]} center={[30, 10, 0]} size={0.07} opacity={0.6} seed={13} />
      </Stage>
      <div style={{position: 'absolute', left: 130, top: 150}}>
        <Kicker text="NYSE: ENE · Share price" start={8} size={18} />
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 160, color: p >= 0.999 ? C.amber : C.white, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums',
          textShadow: p >= 0.999 ? '0 0 40px rgba(255,194,61,0.45)' : 'none'}}>${(p >= 0.999 ? 90.75 : price).toFixed(2)}</div>
        <div style={{fontFamily: F.mono, fontSize: 22, color: C.dim, letterSpacing: 3, opacity: prog(f, peakAt, peakAt + 15)}}>PEAK CLOSE · AUGUST 2000</div>
      </div>
      <GlassCard start={cue('stock', 'seventy billion', -6)} style={{right: 120, top: 170, width: 470}} from="right">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.amber}}>MARKET VALUE</div>
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 84, color: C.white}}>≈ <Counter from={20} to={70} start={cue('stock', 'seventy billion')} dur={40} fmt={(n) => `$${Math.round(n)}B`} /></div>
      </GlassCard>
      <div style={{position: 'absolute', left: 130, right: 130, bottom: 120, opacity: prog(f, cue('stock', 'heartbeat', -20), cue('stock', 'heartbeat'))}}>
        <Heartbeat w={1660} h={120} p={prog(f, cue('stock', 'executives', 0), dur - 10, (x) => x)} color={C.amber} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, opacity: k}} />
    </AbsoluteFill>
  );
};

/* 6 — TRADING: globe network → California blackout grid */
export const A6Trading: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('trading', 'And during', -4);
  const words: [string, number][] = [['ELECTRICITY', cue('trading', 'Electricity')], ['BROADBAND', cue('trading', 'Broadband')], ['WEATHER', cue('trading', 'Even the weather', 8)]];
  const sphere = useMemo(() => { const n = 1800, a: [number, number, number][] = []; for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996; a.push([Math.cos(t) * r * 10, y * 10, Math.sin(t) * r * 10]); } return a; }, []);
  const sphereGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sphere.flat()), 3)); return g; }, [sphere]);
  const arcs = useMemo(() => { const r = rng(5); return Array.from({length: 26}, () => { const a = new THREE.Vector3(...sphere[Math.floor(r() * sphere.length)]), b = new THREE.Vector3(...sphere[Math.floor(r() * sphere.length)]); const m = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(10 + a.distanceTo(b) * 0.45); return {pts: new THREE.QuadraticBezierCurve3(a, m, b).getPoints(48), t0: r() * (cut - 40)}; }); }, [sphere, cut]);
  const grid = useMemo(() => { const r = rng(9); return Array.from({length: 2600}, () => ({x: (r() - 0.5) * 120, z: (r() - 0.5) * 70, v: 0.4 + r() * 0.6})); }, []);
  const inst = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial({toneMapped: false}), 2600); m.frustumCulled = false; return m; }, []);
  const shot2 = f >= cut;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const wave = (x: number, z: number) => { const t = (f - cut) / 30; const front = -70 + t * 26; const d = x + z * 0.3 - front; return d < 0 ? Math.max(0.05, 1 - Math.min(1, -d / 6)) : 1; };
  if (shot2) {
    grid.forEach((g, i) => { dummy.position.set(g.x, 0.15, g.z); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); const w = wave(g.x, g.z) * g.v; col.setRGB(3 * w, 1.8 * w, 0.7 * w); inst.setColorAt(i, col); });
    inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }
  return (
    <AbsoluteFill>
      {!shot2 ? (
        <Stage fog={0.012} bloom={1.3} threshold={0.45}>
          <CameraRig keys={[{f: 0, p: [0, 4, 34], t: [0, 0, 0], fov: 34}, {f: cut, p: [-6, 6, 27], t: [0, 0, 0], fov: 34}]} />
          <group rotation={[0.3, f * 0.004, 0]}>
            <points geometry={sphereGeo}><pointsMaterial size={0.09} color={[1.6, 1.3, 0.9]} toneMapped={false} transparent opacity={0.9} /></points>
            <mesh><sphereGeometry args={[9.9, 64, 64]} /><meshStandardMaterial color="#05070b" metalness={0.5} roughness={0.6} /></mesh>
            {arcs.map((a, i) => { const p = prog(f, a.t0, a.t0 + 40, easeOut); const n = Math.max(2, Math.floor(a.pts.length * p)); return <Line key={i} points={a.pts.slice(0, n)} color={i % 3 === 0 ? C.teal : C.amber} lineWidth={1.6} transparent opacity={0.9} />; })}
          </group>
          <ambientLight intensity={0.2} />
          <Dust count={1500} box={[80, 40, 40]} center={[0, 0, -10]} size={0.08} opacity={0.5} seed={17} />
        </Stage>
      ) : (
        <Stage fog={0.014} bloom={1.2} threshold={0.45} post>
          <CameraRig keys={[{f: cut, p: [-40, 26, 34], t: [0, 0, -4], fov: 34}, {f: dur, p: [-20, 20, 30], t: [6, 0, -4], fov: 32}]} />
          <primitive object={inst} />
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#05070b" roughness={1} /></mesh>
          <Dust count={1500} box={[120, 20, 80]} center={[0, 8, 0]} size={0.08} opacity={0.4} seed={19} />
        </Stage>
      )}
      {!shot2 && words.map(([w, at], i) => {
        const nx = words[i + 1]?.[1] ?? cut;
        const o = prog(f, at, at + 8) * interpolate(f, [nx - 6, nx], [1, 0], clamp);
        return <div key={w} style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', opacity: o, fontFamily: F.display, fontSize: 170, letterSpacing: interpolate(f, [at, nx], [10, 30]), color: C.white,
          textShadow: '0 0 50px rgba(0,0,0,0.9)'}}>{w}</div>;
      })}
      {!shot2 && <div style={{position: 'absolute', left: 130, top: 150}}><Kicker text="EnronOnline · Everything is tradable" start={6} size={18} /></div>}
      {shot2 && <>
        <div style={{position: 'absolute', left: 130, top: 150}}><Kicker text="California · 2000–2001" start={cut + 6} size={18} /></div>
        <div style={{position: 'absolute', left: 130, top: 200}}><RevealText text="ROLLING BLACKOUTS" start={cut + cue('trading', 'blackouts') - cut - 10} size={110} font={F.display} weight={400} tracking={8} color={C.red} glow="0 0 40px rgba(255,77,77,0.4)" /></div>
      </>}
    </AbsoluteFill>
  );
};

/* 7 — MEMO: resignation + Watkins letter */
export const A7Memo: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('memo', 'The next day', -6);
  const shot1 = f < cut;
  const off = prog(f, cue('memo', 'Skilling resigned'), cut - 10, (x) => x);
  const dp = prog(f, cut, cut + 40, easeOut);
  const push = prog(f, cut, dur, (x) => x);
  const q = cue('memo', 'I am incredibly');
  return (
    <AbsoluteFill>
      {shot1 ? (
        <Stage fog={0.02} bloom={1.1} threshold={0.55}>
          <CameraRig keys={[{f: 0, p: [10, 14, 34], t: [0, 26, 0], fov: 30}, {f: cut, p: [7, 18, 26], t: [0, 30, 0], fov: 28}]} />
          <ambientLight intensity={0.05} />
          <spotLight position={[0, 60, -40]} angle={0.5} penumbra={0.9} intensity={900} decay={1.6} color={C.crimson} />
          <Tower pos={[0, 0, 0]} size={[7, 46, 7]} seed={3} lit={0.42} windows={1 - off * 0.85} edge={C.amber} edgeI={3 - off * 2} />
          <Tower pos={[-14, 0, -12]} size={[5, 28, 5]} seed={5} lit={0.25} windows={0.6} />
          <Tower pos={[13, 0, -16]} size={[6, 34, 5]} seed={6} lit={0.25} windows={0.6} />
          <Dust count={2500} box={[50, 50, 40]} center={[0, 20, 0]} size={0.08} opacity={0.6} seed={23} />
          <Floor />
        </Stage>
      ) : (
        <Stage fog={0.04} bloom={0.8} threshold={0.65}>
          <CameraRig keys={[{f: cut, p: [0, 8, 24], t: [0, 8, 0], fov: 34}, {f: dur, p: [3, 8, 20], t: [0, 8, 0], fov: 34}]} />
          <spotLight position={[0, 26, 8]} angle={0.4} penumbra={0.9} intensity={900} decay={1.6} color="#ffdcb0" />
          <GodRay position={[-6, 22, -4]} rotation={[0, 0, -0.25]} length={34} top={0.5} bottom={8} opacity={0.16} />
          <Dust count={2500} box={[40, 30, 30]} center={[0, 8, 0]} size={0.08} opacity={0.8} seed={29} />
        </Stage>
      )}
      <ChapterCard n={4} title="THE WARNING" start={4} dur={cue('memo', 'Skilling resigned') - 8} color={C.red} />
      {shot1 && (
        <GlassCard start={cue('memo', 'Skilling resigned', -4)} out={cut - 16} style={{left: 130, top: 600, width: 760}}>
          <div style={{fontFamily: F.mono, fontSize: 22, color: C.amber, letterSpacing: 4}}>AUGUST 14, 2001</div>
          <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 54, color: C.white, marginTop: 10, lineHeight: 1.1}}>Skilling resigns after six months as CEO</div>
        </GlassCard>
      )}
      {!shot1 && (
        <AbsoluteFill style={{perspective: 1800, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{transform: `translate(${lerp(-80, 240, dp) - push * 30}px, ${lerp(500, 170, dp) - push * 60}px) rotateX(${lerp(40, 10, dp)}deg) rotateY(${lerp(-14, -6, dp)}deg) rotateZ(2deg) scale(${0.66 + push * 0.14})`, opacity: dp}}>
            <Memo title="" font="SpecialElite" size={29} head={[['TO:', 'Kenneth Lay'], ['FROM:', 'Sherron Watkins'], ['DATE:', 'August 15, 2001']]}
              paras={[[{t: 'Dear Mr. Lay,'}], [{t: 'Has Enron become a risky place to work? For those of us who didn’t get rich over the last few years, can we afford to stay?'}],
                [{t: 'I am incredibly nervous that we will implode in a wave of accounting scandals.', hl: q, color: 'rgba(255,77,77,0.55)'}],
                [{t: 'The valuations of the '}, {t: 'Raptor and Condor vehicles', red: q + 60}, {t: ' are '}, {t: 'a serious problem', red: q + 70}, {t: '.'}]]} />
          </div>
        </AbsoluteFill>
      )}
      {!shot1 && <LowerThird name="Sherron Watkins" role="Vice President · Corporate Development" start={cut + 30} dur={dur - cut - 40} x={120} y={790} color={C.red} />}
    </AbsoluteFill>
  );
};
