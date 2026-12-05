import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {clamp, easeOut, prog, lerp, Key} from '../lib/anim';
import {cue} from '../lib/timeline';
import {Stage, Floor} from '../three/Stage';
import {CameraRig, Dust, GodRay, Tower, makeCity, Label} from '../three/Kit';
import {Kicker, RevealText, LowerThird, ChapterCard, Counter} from '../common/Type';
import {GlassCard} from '../common/Glass';
import {Memo} from '../common/Doc';

const orbit = (a: number, r: number, h: number, ty: number): Key => ({f: 0, p: [Math.cos(a) * r, h, Math.sin(a) * r], t: [0, ty, 0]});

export const CityScene: React.FC<{seed?: number; windows?: number; heroWindows?: number; sink?: (i: number) => number; red?: number; heroEdge?: string; n?: number}> = ({seed = 11, windows = 1, heroWindows = 1, sink, red = 1, heroEdge = C.amber, n = 70}) => {
  const city = useMemo(() => makeCity(seed, n, 10, 90), [seed, n]);
  return (
    <>
      <ambientLight intensity={0.08} color="#7d8cff" />
      <directionalLight position={[-30, 40, 30]} intensity={0.5} color="#9fb4ff" />
      <spotLight position={[0, 60, -45]} angle={0.5} penumbra={0.9} intensity={1200 * red} distance={0} decay={1.6} color={C.crimson} />
      <spotLight position={[25, 5, 25]} angle={0.6} penumbra={1} intensity={180} decay={1.4} color={C.amber} />
      <Tower pos={[0, 0, 0]} size={[7, 46, 7]} seed={3} lit={0.42} windows={heroWindows} edge={heroEdge} edgeI={3.2} sink={sink ? sink(-1) : 0} />
      {city.map((t, i) => <Tower key={i} pos={t.pos} size={t.size} seed={t.seed} lit={t.lit} windows={windows} sink={sink ? sink(i) : 0} />)}
      <Floor />
    </>
  );
};

/* 0 — COLD OPEN */
export const A0Cold: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('cold', 'Inside a glass', -6);
  const shot1 = f < cut;
  const k = shot1 ? prog(f, 0, cut, (x) => x) : prog(f, cut, dur, (x) => x);
  const cam: Key = shot1
    ? {f, p: [lerp(-5, -2.5, k), lerp(1.0, 2.2, k), lerp(24, 15, k)], t: [0, lerp(8, 30, k), 0], fov: 34}
    : {...orbit(lerp(0.9, 0.35, k), lerp(46, 40, k), lerp(26, 33, k), 24), fov: 30};
  return (
    <AbsoluteFill>
      <Stage fog={0.016} bloom={1.1} threshold={0.55}>
        <CameraRig keys={[cam]} />
        <CityScene />
        <GodRay position={[0, 52, 0]} length={40} top={1} bottom={14} opacity={0.12} color="#ffc98a" />
        <GodRay position={[12, 40, -10]} rotation={[0, 0, 0.35]} length={50} top={0.5} bottom={9} opacity={0.07} color="#ff6a6a" />
        <Dust count={3500} box={[60, 40, 60]} center={[0, 18, 0]} size={0.09} opacity={0.7} />
      </Stage>
      <div style={{position: 'absolute', left: 130, top: 640}}>
        <Kicker text="Houston, Texas" start={12} out={cut - 20} />
        <div style={{marginTop: 18}}><RevealText text="December 2, 2001" start={22} size={124} weight={700} out={cut - 16} glow="0 0 40px rgba(0,0,0,0.6)" /></div>
      </div>
      {!shot1 && <>
        <LowerThird name="1400 Smith Street" role="Enron Corporation · Headquarters" start={cut + 18} dur={150} />
        <div style={{position: 'absolute', right: 130, top: 170, textAlign: 'right'}}>
          <Kicker text="Fortune 500 · Rank #7" start={cue('cold', "America's", 4)} color={C.white} size={20} out={dur - 30} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', background: 'radial-gradient(ellipse 40% 60% at 50% 50%, rgba(0,0,0,0.75), rgba(0,0,0,0) 100%)', padding: '30px 0'}}>
          <RevealText text="THE LARGEST BANKRUPTCY IN AMERICAN HISTORY" start={cue('cold', 'it will file', 0)} size={46} font={F.display} weight={400} tracking={10} align="center" color={C.red} stagger={3} out={dur - 22} glow="0 0 18px #000, 0 0 50px #000, 0 0 90px rgba(0,0,0,0.9)" />
        </div>
      </>}
    </AbsoluteFill>
  );
};

/* 1 — TITLE */
export const A1Title: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = prog(f, 0, dur, (x) => x);
  const sweep = interpolate(f, [0, dur], [-30, 30]);
  const tp = prog(f, 20, 80, easeOut);
  const outO = interpolate(f, [dur - 30, dur - 6], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Stage fog={0.02} bloom={1.2} threshold={0.5} exposure={1.1}>
        <CameraRig keys={[{f: 0, p: [0, 3, 46], t: [0, 13, 0], fov: 30}, {f: dur, p: [4, 6, 31], t: [0, 14, 0], fov: 28}]} />
        <ambientLight intensity={0.04} />
        <spotLight position={[sweep, 18, 18]} angle={0.35} penumbra={0.8} intensity={900} decay={1.5} color="#ffe2b0" />
        <spotLight position={[0, 40, -20]} angle={0.5} penumbra={1} intensity={900} decay={1.5} color={C.crimson} />
        <mesh position={[0, 15, -2]} rotation={[0, lerp(-0.25, 0.2, k), 0]}>
          <boxGeometry args={[11, 30, 1.4]} />
          <meshStandardMaterial color="#0d1016" metalness={0.95} roughness={0.22} />
        </mesh>
        <GodRay position={[0, 34, -2]} length={40} top={0.8} bottom={10} opacity={0.14} />
        <Dust count={2500} box={[50, 34, 40]} center={[0, 14, 0]} size={0.08} opacity={0.75} seed={4} />
        <Floor />
      </Stage>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: outO}}>
        <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 250, letterSpacing: lerp(70, 26, tp), opacity: tp, marginTop: -40,
          backgroundImage: 'linear-gradient(100deg, #6f7580 0%, #f5f7fa 40%, #ffd27a 50%, #f5f7fa 60%, #6f7580 100%)', backgroundSize: '300% 100%',
          backgroundPosition: `${interpolate(f, [10, dur], [100, 0])}% 0`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `blur(${(1 - tp) * 14}px)`,
          textShadow: 'none'}}>ENRON</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: -6}}>
          <div style={{height: 1, width: 180 * prog(f, 60, 100, easeOut), background: C.amber}} />
          <RevealText text="THE CROOKED E" start={66} size={54} font={F.display} weight={400} tracking={18} color={C.amber} />
          <div style={{height: 1, width: 180 * prog(f, 60, 100, easeOut), background: C.amber}} />
        </div>
        <div style={{marginTop: 40}}><Kicker text="A Night Market Documentary" start={cue('title', 'sold the future')} color={C.dim} size={16} line={false} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2 — ORIGIN 1985 */
const YEARS = [1985, 1992, 1996, 2000, 2001];
export const A2Origin: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = prog(f, 0, dur, (x) => x);
  const merge = cue('origin', 'Kenneth Lay', -10);
  const pipes = [-4.5, -1.5, 1.5, 4.5];
  return (
    <AbsoluteFill>
      <Stage fog={0.02} bloom={1.0} threshold={0.55}>
        <CameraRig keys={[{f: 0, p: [9, 3.2, 70], t: [0, 2.6, 40], fov: 36}, {f: dur, p: [7, 5.5, 34], t: [-1, 3.5, 6], fov: 34}]} />
        <ambientLight intensity={0.06} />
        <directionalLight position={[20, 30, 10]} intensity={0.8} color="#9fb4ff" />
        <spotLight position={[-10, 20, 30]} angle={0.7} penumbra={1} intensity={600} decay={1.5} color={C.amber} />
        {pipes.map((x, i) => (
          <group key={i}>
            <mesh position={[x, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.6, 0.6, 220, 32]} />
              <meshStandardMaterial color="#1a1f27" metalness={0.9} roughness={0.35} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((j) => {
              const z = 110 - ((f * 0.55 + j * 37 + i * 13) % 220);
              return <mesh key={j} position={[x, 0.7, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.62, 0.62, 2.4, 24]} /><meshBasicMaterial color={[3.2, 1.9, 0.5]} toneMapped={false} /></mesh>;
            })}
          </group>
        ))}
        <mesh position={[-9, 5, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 220, 8]} /><meshBasicMaterial color={[2.4, 1.6, 0.6]} toneMapped={false} /></mesh>
        {YEARS.map((y, i) => (
          <group key={y} position={[-9, 5, 40 - i * 22]}>
            <mesh><sphereGeometry args={[0.35, 24, 24]} /><meshBasicMaterial color={i === 0 ? [4, 2.6, 0.8] : [1.2, 1.2, 1.3]} toneMapped={false} /></mesh>
            <Label text={String(y)} position={[0, 1.6, 0]} scale={5} rotation={[0, 0.25, 0]} opacity={i === 0 ? 1 : 0.55} />
          </group>
        ))}
        <Dust count={2500} box={[40, 14, 140]} center={[0, 6, 20]} size={0.07} opacity={0.6} seed={8} />
        <Floor />
      </Stage>
      <ChapterCard n={1} title="THE PIPELINE" start={4} dur={cue('origin', 'with a merger') - 4} />
      <GlassCard start={cue('origin', 'two pipeline', -4)} out={merge + 30} from="left" style={{left: 150, top: 430, width: 520}}>
        <Kicker text="Houston · Texas" start={cue('origin', 'two pipeline')} size={16} />
        <div style={{fontFamily: F.display, fontSize: 64, color: C.white, marginTop: 10, letterSpacing: 3}}>HOUSTON NATURAL GAS</div>
      </GlassCard>
      <GlassCard start={cue('origin', 'two pipeline', 10)} out={merge + 30} from="right" style={{right: 150, top: 430, width: 520}}>
        <Kicker text="Omaha · Nebraska" start={cue('origin', 'two pipeline', 14)} size={16} />
        <div style={{fontFamily: F.display, fontSize: 64, color: C.white, marginTop: 10, letterSpacing: 3}}>INTERNORTH</div>
      </GlassCard>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', opacity: prog(f, merge + 30, merge + 50) * interpolate(f, [dur - 20, dur - 5], [1, 0], clamp)}}>
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 30, letterSpacing: 14, color: C.amber}}>1985 · MERGER</div>
        <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 120, color: C.white, letterSpacing: interpolate(f, [merge + 30, dur], [40, 18], clamp)}}>ENRON</div>
      </div>
      <LowerThird name="Kenneth Lay" role="Chairman & Chief Executive" start={merge + 4} dur={dur - merge - 10} />
      <div style={{position: 'absolute', right: 130, top: 760, textAlign: 'right', opacity: prog(f, cue('origin', 'thirty-seven'), cue('origin', 'thirty-seven') + 15)}}>
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 96, color: C.white}}>
          <Counter from={0} to={37000} start={cue('origin', 'thirty-seven')} dur={45} />
        </div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 20, letterSpacing: 6, color: C.amber}}>MILES OF PIPELINE · AND DEBT</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920 * k, height: 3, background: 'transparent'}} />
    </AbsoluteFill>
  );
};

/* 3 — THE IDEA (mark-to-market) */
export const A3Idea: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const docAt = cue('idea', 'In nineteen ninety-two', -8);
  const words = [['GAS', cue('idea', 'trade natural gas')], ['CONTRACT', cue('idea', 'like a financial', -6)], ['MARKET', cue('idea', 'financial product', 4)]] as const;
  const papers = useMemo(() => Array.from({length: 40}, (_, i) => ({x: Math.sin(i * 12.9) * 18, y: 2 + ((i * 7.3) % 16), z: -10 + Math.cos(i * 3.1) * 14, r: i * 0.7})), []);
  const dp = prog(f, docAt, docAt + 40, easeOut);
  const push = prog(f, docAt, dur, (x) => x);
  return (
    <AbsoluteFill>
      <Stage fog={0.035} bloom={0.9} threshold={0.6}>
        <CameraRig keys={[{f: 0, p: [0, 9, 26], t: [0, 8, 0], fov: 34}, {f: dur, p: [-4, 10, 18], t: [0, 8.5, -2], fov: 32}]} />
        <ambientLight intensity={0.1} />
        <spotLight position={[0, 30, 6]} angle={0.45} penumbra={0.9} intensity={1200} decay={1.6} color="#ffd9a8" />
        <pointLight position={[-14, 6, 4]} intensity={40} color={C.amberDeep} decay={1.4} />
        {papers.map((p, i) => (
          <mesh key={i} position={[p.x, p.y + Math.sin(f / 60 + i) * 0.4, p.z]} rotation={[p.r + f * 0.002, p.r * 0.6 + f * 0.003, p.r * 0.3]}>
            <boxGeometry args={[2.1, 2.8, 0.01]} />
            <meshStandardMaterial color="#e6dcc4" roughness={0.85} metalness={0} emissive="#5a4630" emissiveIntensity={0.35} />
          </mesh>
        ))}
        <GodRay position={[0, 24, 2]} length={34} top={0.6} bottom={9} opacity={0.18} />
        <Dust count={2500} box={[40, 24, 30]} center={[0, 9, 0]} size={0.07} opacity={0.75} seed={5} />
      </Stage>
      <ChapterCard n={2} title="THE IDEA" start={4} dur={cue('idea', 'with a radical') + 10} />
      <LowerThird name="Jeffrey Skilling" role="Consultant · Later Enron CEO" start={cue('idea', 'Jeffrey')} dur={docAt - cue('idea', 'Jeffrey') - 6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'center',
        opacity: interpolate(f, [docAt - 16, docAt], [1, 0], clamp)}}>
        {words.map(([w, at], i) => (
          <React.Fragment key={w}>
            {i > 0 && <div style={{width: 110 * prog(f, at - 6, at + 10, easeOut), height: 2, background: C.amber, boxShadow: `0 0 12px ${C.amber}`}} />}
            <div style={{fontFamily: F.display, fontSize: 120, color: i === 2 ? C.amber : C.white, letterSpacing: 6, opacity: prog(f, at, at + 14), transform: `translateY(${(1 - prog(f, at, at + 20, easeOut)) * 30}px)`}}>{w}</div>
          </React.Fragment>
        ))}
      </div>
      {f >= docAt && (
        <AbsoluteFill style={{perspective: 1600, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{transform: `translateY(${lerp(520, 160, dp) - push * 40}px) rotateX(${lerp(42, 14, dp)}deg) rotateZ(${lerp(-6, -2, dp)}deg) scale(${0.62 + push * 0.12})`, opacity: dp}}>
            <Memo title="MEMORANDUM" head={[['TO:', 'Enron Gas Services'], ['FROM:', 'Office of the Chief Accountant'], ['DATE:', 'January 30, 1992'], ['RE:', 'Accounting for energy contracts']]}
              paras={[[{t: 'Staff will not object to the use of '}, {t: 'mark-to-market accounting', hl: cue('idea', 'book future') }, {t: ' for natural gas trading contracts, beginning with fiscal year 1992.'}],
                [{t: 'Under this method, the '}, {t: 'estimated value of future deals', hl: cue('idea', 'as profit', -8)}, {t: ' may be '}, {t: 'recognized as income today', hl: cue('idea', 'today', -2), color: 'rgba(255,77,77,0.55)'}, {t: ', at the time the contract is signed.'}],
                [{t: 'Assumptions used in the valuation: '}, {t: 'determined by management', red: cue('idea', 'It was called')}, {t: '.'}]]} />
          </div>
        </AbsoluteFill>
      )}
      {f >= docAt && <div style={{position: 'absolute', right: 120, top: 130}}><Kicker text="Dramatized recreation" start={docAt + 20} color={C.dim} size={14} line={false} /></div>}
      {f >= cue('idea', 'It was called') && (
        <div style={{position: 'absolute', left: 120, top: 150}}>
          <RevealText text="MARK-TO-MARKET" start={cue('idea', 'It was called', 6)} size={96} font={F.display} weight={400} tracking={8} color={C.amber} glow="0 0 30px rgba(255,194,61,0.5)" />
        </div>
      )}
    </AbsoluteFill>
  );
};
