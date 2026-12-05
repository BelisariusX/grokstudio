import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {clamp, easeOut, prog, lerp} from '../lib/anim';
import {cue} from '../lib/timeline';
import {Stage} from '../three/Stage';
import {CameraRig, Dust, GodRay} from '../three/Kit';
import {Kicker, RevealText, LowerThird, ChapterCard, Counter} from '../common/Type';
import {GlassCard, glass} from '../common/Glass';
import {Memo, Newspaper} from '../common/Doc';
import {LineChart, Heartbeat, ENE, REVENUE} from '../common/Charts';
import {Clip, Shade, Certificate, DocPlane} from './Kit';

const COOL = 'contrast(1.12) saturate(0.7) brightness(0.78) hue-rotate(-8deg)';
const WARM = 'contrast(1.1) saturate(0.9) brightness(0.8) sepia(0.25)';
const RED = 'grayscale(0.6) sepia(0.7) hue-rotate(-38deg) saturate(2.4) brightness(0.62) contrast(1.2)';

/* 0 — COLD OPEN */
export const B0Cold: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('cold', 'Inside a glass', -6);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={cut}><Clip src="s15_houston" dur={cut} from={6} zoom={[1.12, 1.04]} filter={COOL} /></Sequence>
      <Sequence from={cut}><Clip src="s01_tower" dur={dur - cut} from={4} zoom={[1.04, 1.2]} y={[10, -20]} filter={'brightness(1.9) contrast(1.15) saturate(0.75) sepia(0.15)'} /></Sequence>
      <Shade top={0.5} bottom={0.75} left={0.5} />
      <div style={{position: 'absolute', left: 130, top: 640}}>
        <Kicker text="Houston, Texas" start={12} out={cut - 20} />
        <div style={{marginTop: 18}}><RevealText text="December 2, 2001" start={22} size={124} weight={700} out={cut - 16} /></div>
      </div>
      {f >= cut && <>
        <LowerThird name="1400 Smith Street" role="Enron Corporation · Headquarters" start={cut + 18} dur={150} />
        <GlassCard start={cue('cold', "America's", -4)} out={dur - 30} style={{right: 120, top: 150, width: 420}} from="right">
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.amber}}>FORTUNE 500 · 2001</div>
          <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 92, color: C.white, lineHeight: 1}}>#7</div>
          <div style={{fontFamily: F.sans, fontSize: 18, color: C.dim, letterSpacing: 3}}>LARGEST U.S. COMPANY</div>
        </GlassCard>
        <div style={{position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center'}}>
          <RevealText text="THE LARGEST BANKRUPTCY IN AMERICAN HISTORY" start={cue('cold', 'it will file')} size={46} font={F.display} weight={400} tracking={10} align="center" color={C.red} stagger={3} out={dur - 22} glow="0 0 30px rgba(255,77,77,0.45)" />
        </div>
      </>}
    </AbsoluteFill>
  );
};

/* 1 — TITLE over amber smoke */
export const B1Title: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const tp = prog(f, 14, 70, easeOut);
  const outO = interpolate(f, [dur - 30, dur - 6], [1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#030406'}}>
      <Clip src="s11_smoke" dur={dur} from={3} zoom={[1.0, 1.12]} filter="sepia(1) saturate(2.2) hue-rotate(-14deg) brightness(0.55) contrast(1.35)" blend="screen" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 30%, rgba(3,4,6,0.85) 80%)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: outO, perspective: 1200}}>
        <div style={{transform: `translateZ(${lerp(-200, 0, tp)}px) rotateX(${lerp(14, 0, tp)}deg)`, fontFamily: F.serif, fontWeight: 900, fontSize: 250, letterSpacing: lerp(60, 26, tp), opacity: tp,
          backgroundImage: 'linear-gradient(100deg, #6f7580 0%, #f5f7fa 40%, #ffd27a 50%, #f5f7fa 60%, #6f7580 100%)', backgroundSize: '300% 100%',
          backgroundPosition: `${interpolate(f, [10, dur], [100, 0])}% 0`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `blur(${(1 - tp) * 14}px) drop-shadow(0 0 30px rgba(255,170,60,0.25))`}}>ENRON</div>
        <RevealText text="THE CROOKED E" start={60} size={54} font={F.display} weight={400} tracking={18} color={C.amber} align="center" />
        <div style={{marginTop: 40}}><Kicker text="A Night Market Documentary" start={cue('title', 'sold the future')} color={C.dim} size={16} line={false} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 2 — ORIGIN: footage + 2.5D certificates with rack focus */
export const B2Origin: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const merge = cue('origin', 'Kenneth Lay', -10);
  const c1 = cue('origin', 'two pipeline', -6);
  const focusB = prog(f, c1 + 50, c1 + 75);
  const camX = lerp(-60, 60, prog(f, c1, merge + 20, (x) => x));
  const cp = prog(f, c1, c1 + 30, easeOut) * interpolate(f, [merge, merge + 25], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Clip src="s03_pipe" dur={dur} zoom={[1.15, 1.05]} x={[-30, 30]} filter={`${WARM} blur(${cp * 6}px)`} />
      <Shade top={0.55} bottom={0.75} />
      <AbsoluteFill style={{background: `rgba(4,5,8,${0.45 * cp})`}} />
      <AbsoluteFill style={{perspective: 1400, opacity: cp}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateX(${camX}px) rotateY(${camX * -0.03}deg)`}}>
          <div style={{position: 'absolute', left: 170, top: 250, transform: 'translateZ(-160px) rotateY(16deg) rotateZ(-4deg)', filter: `blur(${focusB * 7}px)`, opacity: 1 - focusB * 0.3}}>
            <Certificate title="Houston Natural Gas Corporation" sub="Houston, Texas" year="CAPITAL STOCK" />
          </div>
          <div style={{position: 'absolute', left: 960, top: 330, transform: 'translateZ(120px) rotateY(-14deg) rotateZ(3deg)', filter: `blur(${(1 - focusB) * 7}px)`}}>
            <Certificate title="InterNorth, Inc." sub="Omaha, Nebraska" year="CAPITAL STOCK" w={700} />
          </div>
        </div>
      </AbsoluteFill>
      <ChapterCard n={1} title="THE PIPELINE" start={4} dur={c1 - 4} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: prog(f, merge + 20, merge + 40) * interpolate(f, [dur - 20, dur - 5], [1, 0], clamp)}}>
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 30, letterSpacing: 14, color: C.amber}}>1985 · MERGER</div>
        <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 130, color: C.white, letterSpacing: interpolate(f, [merge + 20, dur], [40, 18], clamp), textShadow: '0 10px 60px rgba(0,0,0,0.7)'}}>ENRON</div>
      </div>
      <LowerThird name="Kenneth Lay" role="Chairman & Chief Executive" start={merge + 4} dur={dur - merge - 10} />
      <GlassCard start={cue('origin', 'thirty-seven', -4)} style={{right: 120, top: 720, width: 520}} from="right">
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 84, color: C.white, lineHeight: 1}}><Counter from={0} to={37000} start={cue('origin', 'thirty-seven')} dur={45} /></div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 18, letterSpacing: 6, color: C.amber, marginTop: 8}}>MILES OF PIPELINE</div>
      </GlassCard>
    </AbsoluteFill>
  );
};

/* 3 — IDEA: 3D floating documents in volumetric space, rack focus (DoF) */
export const B3Idea: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const docs = useMemo(() => [
    {p: [-5.6, -0.6, -1.5] as [number, number, number], r: [0.05, 0.45, -0.06] as [number, number, number], t: 'TRADING DESK MEMO'},
    {p: [2.6, 0.4, -2] as [number, number, number], r: [-0.08, -0.3, 0.05] as [number, number, number], t: 'MARK-TO-MARKET'},
    {p: [-5.5, 2.5, -9] as [number, number, number], r: [0.1, 0.5, 0.1] as [number, number, number], t: 'GAS BANK PROPOSAL'},
    {p: [6.5, 3.2, -12] as [number, number, number], r: [0, -0.5, -0.1] as [number, number, number], t: 'FORWARD CONTRACTS'},
    {p: [0.5, -2.4, -6] as [number, number, number], r: [-0.4, 0.1, 0.2] as [number, number, number], t: 'VALUATION MODEL'},
    {p: [-1.5, 4.2, -16] as [number, number, number], r: [0.2, 0.2, -0.2] as [number, number, number], t: 'BOARD MINUTES'},
  ], []);
  const rack = cue('idea', 'In nineteen ninety-two', -10);
  const fk = prog(f, rack, rack + 40);
  const target: [number, number, number] = [lerp(docs[0].p[0], docs[1].p[0], fk), lerp(docs[0].p[1], docs[1].p[1], fk), lerp(docs[0].p[2], docs[1].p[2], fk)];
  const k = prog(f, 0, dur, (x) => x);
  const hl = prog(f, cue('idea', 'book future'), cue('idea', 'today') + 10, (x) => x);
  const words = [['GAS', cue('idea', 'trade natural gas')], ['CONTRACT', cue('idea', 'like a financial', -6)], ['MARKET', cue('idea', 'financial product', 4)]] as const;
  return (
    <AbsoluteFill>
      <Stage fog={0.045} bloom={0.8} threshold={0.7} bg="#06070a" dof={{target, range: 3.5, bokeh: 5}}>
        <CameraRig keys={[{f: 0, p: [-1.5, 1.4, 14], t: [-1, 1, 0], fov: 38}, {f: rack, p: [-0.5, 1.2, 11], t: [0, 0.8, -1], fov: 36}, {f: dur, p: [2.4, 0.9, 6.4], t: [2.6, 0.4, -2], fov: 34}]} drift={0.03} />
        <ambientLight intensity={0.25} />
        <spotLight position={[2, 14, 6]} angle={0.5} penumbra={0.9} intensity={500} decay={1.6} color="#ffdcb0" />
        <pointLight position={[-8, 2, 2]} intensity={40} color={C.teal} decay={1.5} />
        {docs.map((d, i) => <DocPlane key={i} seed={i + 3} title={d.t} position={[d.p[0], d.p[1] + Math.sin(f / 50 + i) * 0.12, d.p[2]]} rotation={[d.r[0], d.r[1] + Math.sin(f / 80 + i) * 0.04, d.r[2]]} hl={i === 1 ? hl : -1} />)}
        <GodRay position={[1, 10, -2]} rotation={[0, 0, -0.2]} length={18} top={0.4} bottom={5} opacity={0.2} />
        <Dust count={2500} box={[24, 14, 30]} center={[0, 1, -4]} size={0.04} opacity={0.8} seed={51} />
      </Stage>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.55) 30%, rgba(4,5,8,0) 55%)', opacity: interpolate(f, [0, 10, cue('idea', 'with a radical') + 14, cue('idea', 'with a radical') + 34], [0, 1, 1, 0.35], clamp)}} />
      <ChapterCard n={2} title="THE IDEA" start={4} dur={cue('idea', 'with a radical') + 10} />
      <LowerThird name="Jeffrey Skilling" role="Consultant · Later Enron CEO" start={cue('idea', 'Jeffrey')} dur={rack - cue('idea', 'Jeffrey') - 6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center', gap: 30, alignItems: 'center', opacity: interpolate(f, [rack - 10, rack + 6], [1, 0], clamp)}}>
        {words.map(([w, at], i) => (
          <React.Fragment key={w}>
            {i > 0 && <div style={{width: 80 * prog(f, at - 6, at + 10, easeOut), height: 2, background: C.amber}} />}
            <div style={{...glass, padding: '10px 26px', fontFamily: F.display, fontSize: 64, color: i === 2 ? C.amber : C.white, letterSpacing: 5, opacity: prog(f, at, at + 14)}}>{w}</div>
          </React.Fragment>
        ))}
      </div>
      {f >= cue('idea', 'It was called') && <div style={{position: 'absolute', left: 120, bottom: 150}}><RevealText text="MARK-TO-MARKET" start={cue('idea', 'It was called', 6)} size={96} font={F.display} weight={400} tracking={8} color={C.amber} /></div>}
      <div style={{position: 'absolute', right: 120, top: 130, opacity: prog(f, rack, rack + 20)}}><Kicker text="Future profit → booked today" start={rack} size={16} color={C.dim} line={false} /></div>
      <div style={{opacity: k}} />
    </AbsoluteFill>
  );
};

/* 4 — RISE: glass bar chart over glass-tower footage */
export const B4Rise: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const g0 = cue('rise', 'Revenue climbed');
  const fort = cue('rise', 'Fortune');
  const H = 380;
  return (
    <AbsoluteFill>
      <Clip src="s06_glass" dur={dur} zoom={[1.05, 1.18]} y={[0, -30]} filter={`${COOL} brightness(0.5) contrast(1.25)`} />
      <Shade top={0.6} bottom={0.8} left={0.6} />
      <ChapterCard n={3} title="THE RISE" start={4} dur={g0 - 10} />
      <GlassCard start={g0 - 6} style={{left: 120, top: 200, width: 900, height: 600}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.amber}}>ANNUAL REVENUE · USD</div>
          <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 72, color: C.white}}><Counter from={13.3} to={100.8} start={g0 + 10} dur={110} fmt={(n) => `$${n.toFixed(1)}B`} /></div>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 34, height: H + 20, marginTop: 30, borderBottom: '1px solid rgba(245,247,250,0.3)'}}>
          {REVENUE.map(([y, v], i) => {
            const p = prog(f, g0 + i * 14, g0 + i * 14 + 40, easeOut);
            const hot = i === 4;
            return (
              <div key={y} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
                <div style={{fontFamily: F.mono, fontSize: 22, color: hot ? C.amber : C.white, opacity: p, marginBottom: 8}}>${v}B</div>
                <div style={{width: '100%', height: (v / 100.8) * H * p, background: hot ? `linear-gradient(180deg, ${C.amber}, rgba(255,194,61,0.15))` : 'linear-gradient(180deg, rgba(245,247,250,0.55), rgba(245,247,250,0.06))',
                  borderTop: `2px solid ${hot ? C.amber : C.white}`, boxShadow: hot ? `0 0 40px rgba(255,194,61,0.35)` : 'none', borderRadius: '4px 4px 0 0'}} />
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 34, marginTop: 12}}>{REVENUE.map(([y]) => <div key={y} style={{flex: 1, textAlign: 'center', fontFamily: F.mono, fontSize: 20, color: C.dim}}>{y}</div>)}</div>
      </GlassCard>
      <GlassCard start={fort - 4} style={{right: 120, top: 560, width: 620}} from="right">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 18, letterSpacing: 6, color: C.amber}}>FORTUNE MAGAZINE</div>
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 40, color: C.white, marginTop: 8, lineHeight: 1.15}}>“America’s Most Innovative Company”</div>
        <div style={{display: 'flex', gap: 12, marginTop: 22}}>
          {[1996, 1997, 1998, 1999, 2000, 2001].map((y, i) => { const p = prog(f, fort + 10 + i * 8, fort + 22 + i * 8, easeOut);
            return <div key={y} style={{flex: 1, textAlign: 'center', padding: '10px 0', borderRadius: 8, border: `1px solid rgba(255,194,61,${0.2 + 0.6 * p})`, background: `rgba(255,194,61,${0.18 * p})`, fontFamily: F.mono, fontSize: 20, color: p > 0.5 ? C.white : C.dim}}>{y}</div>; })}
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

/* 5 — STOCK: big glass line chart over defocused ticker */
export const B5Stock: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const data = ENE.filter(([x]) => x <= 2000.66);
  const peakAt = cue('stock', 'ninety dollars', 10);
  const p = prog(f, 8, peakAt, (x) => Math.pow(x, 1.2));
  const i = Math.min(data.length - 1, Math.floor(p * (data.length - 1)));
  const price = p >= 0.999 ? 90.75 : lerp(data[i][1], data[Math.min(data.length - 1, i + 1)][1], p * (data.length - 1) - i);
  return (
    <AbsoluteFill>
      <Clip src="s04_ticker" dur={dur} zoom={[1.3, 1.45]} x={[-40, 40]} filter="blur(16px) grayscale(0.7) brightness(0.45) contrast(1.2) sepia(0.4)" />
      <Shade top={0.4} bottom={0.6} />
      <div style={{position: 'absolute', left: 120, top: 150}}>
        <Kicker text="NYSE: ENE · Share price" start={8} size={18} />
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 150, color: p >= 0.999 ? C.amber : C.white, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>${price.toFixed(2)}</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 400, ...glass, padding: '30px 40px 20px 110px'}}>
        <LineChart id="stockB" data={data} xMin={1997} xMax={2000.7} yMax={100} w={1450} h={380} p={p} xTicks={[1997, 1998, 1999, 2000]} yTicks={[25, 50, 75, 100]} />
      </div>
      <GlassCard start={cue('stock', 'seventy billion', -6)} style={{right: 120, top: 160, width: 460}} from="right">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.amber}}>MARKET VALUE</div>
        <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 84, color: C.white}}>≈ <Counter from={20} to={70} start={cue('stock', 'seventy billion')} dur={40} fmt={(n) => `$${Math.round(n)}B`} /></div>
      </GlassCard>
      <div style={{position: 'absolute', left: 120, right: 120, top: 880, opacity: prog(f, cue('stock', 'heartbeat', -20), cue('stock', 'heartbeat'))}}>
        <Heartbeat w={1680} h={90} p={prog(f, cue('stock', 'executives'), dur - 10, (x) => x)} color={C.amber} />
      </div>
    </AbsoluteFill>
  );
};

/* 6 — TRADING: server macro → power tower with blackout */
export const B6Trading: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('trading', 'And during', -4);
  const words: [string, number][] = [['ELECTRICITY', cue('trading', 'Electricity')], ['BROADBAND', cue('trading', 'Broadband')], ['WEATHER', cue('trading', 'Even the weather', 8)]];
  const bo = cue('trading', 'blackouts', -10);
  const flick = f > bo ? (Math.sin(f * 1.7) > 0.6 ? 0.35 : 1) * interpolate(f, [bo, bo + 40], [1, 0.35], clamp) : 1;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={cut}><Clip src="s13_server" dur={cut} zoom={[1.1, 1.25]} filter={`${COOL} brightness(0.7)`} /></Sequence>
      <Sequence from={cut}><Clip src="s05_power" dur={dur - cut} zoom={[1.04, 1.14]} filter={`contrast(1.25) saturate(0.6) brightness(${0.8 * flick}) sepia(0.2)`} /></Sequence>
      <Shade top={0.5} bottom={0.7} />
      {f < cut && words.map(([w, at], i) => {
        const nx = words[i + 1]?.[1] ?? cut;
        const o = prog(f, at, at + 8) * interpolate(f, [nx - 6, nx], [1, 0], clamp);
        return <div key={w} style={{position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', opacity: o, fontFamily: F.display, fontSize: 170, letterSpacing: interpolate(f, [at, nx], [10, 30]), color: C.white, textShadow: '0 0 60px rgba(0,0,0,0.9)'}}>{w}</div>;
      })}
      {f < cut && <div style={{position: 'absolute', left: 120, top: 150}}><Kicker text="EnronOnline · Everything is tradable" start={6} size={18} /></div>}
      {f >= cut && <>
        <div style={{position: 'absolute', left: 120, top: 150}}><Kicker text="California · 2000–2001" start={cut + 6} size={18} /></div>
        <div style={{position: 'absolute', left: 120, top: 200}}><RevealText text="ROLLING BLACKOUTS" start={bo} size={110} font={F.display} weight={400} tracking={8} color={C.red} /></div>
      </>}
    </AbsoluteFill>
  );
};

/* 7 — MEMO: night office → hands + 2.5D letter with rack focus */
export const B7Memo: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('memo', 'The next day', -6);
  const dp = prog(f, cut, cut + 40, easeOut);
  const push = prog(f, cut, dur, (x) => x);
  const q = cue('memo', 'I am incredibly');
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={cut}><Clip src="s09_office" dur={cut} zoom={[1.05, 1.15]} filter={`${WARM} brightness(${lerp(0.85, 0.45, prog(f, cue('memo', 'Skilling'), cut, (x) => x))})`} /></Sequence>
      <Sequence from={cut}><Clip src="s07_paper" dur={dur - cut} zoom={[1.1, 1.2]} filter={`${WARM} blur(${dp * 9}px) brightness(${0.75 - dp * 0.25})`} /></Sequence>
      <Shade top={0.5} bottom={0.7} />
      <ChapterCard n={4} title="THE WARNING" start={4} dur={cue('memo', 'Skilling resigned') - 8} color={C.red} />
      {f < cut && (
        <GlassCard start={cue('memo', 'Skilling resigned', -4)} out={cut - 16} style={{left: 120, top: 600, width: 760}}>
          <div style={{fontFamily: F.mono, fontSize: 22, color: C.amber, letterSpacing: 4}}>AUGUST 14, 2001</div>
          <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 54, color: C.white, marginTop: 10, lineHeight: 1.1}}>Skilling resigns after six months as CEO</div>
        </GlassCard>
      )}
      {f >= cut && (
        <AbsoluteFill style={{perspective: 1800, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{transform: `translate(${lerp(-80, 240, dp) - push * 30}px, ${lerp(500, 170, dp) - push * 60}px) rotateX(${lerp(40, 10, dp)}deg) rotateY(${lerp(-14, -6, dp)}deg) rotateZ(2deg) scale(${0.66 + push * 0.14})`, opacity: dp}}>
            <Memo title="" font="SpecialElite" size={29} head={[['TO:', 'Kenneth Lay'], ['FROM:', 'Sherron Watkins'], ['DATE:', 'August 15, 2001']]}
              paras={[[{t: 'Dear Mr. Lay,'}], [{t: 'Has Enron become a risky place to work? For those of us who didn’t get rich over the last few years, can we afford to stay?'}],
                [{t: 'I am incredibly nervous that we will implode in a wave of accounting scandals.', hl: q, color: 'rgba(255,77,77,0.55)'}],
                [{t: 'The valuations of the '}, {t: 'Raptor and Condor vehicles', red: q + 60}, {t: ' are '}, {t: 'a serious problem', red: q + 70}, {t: '.'}]]} />
          </div>
        </AbsoluteFill>
      )}
      {f >= cut && <LowerThird name="Sherron Watkins" role="Vice President · Corporate Development" start={cut + 30} dur={dur - cut - 40} x={120} y={790} color={C.red} />}
    </AbsoluteFill>
  );
};

/* 8 — MACHINE: SVG network over money footage */
const ENT: [string, string][] = [['LJM1', 'L J M'], ['LJM2', 'L J M'], ['CHEWCO', 'Chewco'], ['JEDI', 'Chewco'], ['RAPTOR I', 'The Raptors'], ['RAPTOR II', 'The Raptors'], ['RAPTOR III', 'The Raptors'], ['RAPTOR IV', 'The Raptors']];
export const B8Machine: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const hid = cue('machine', 'They hid');
  const cx = 1180, cy = 520;
  const rot = f * 0.0025;
  return (
    <AbsoluteFill>
      <Clip src="s14_money" dur={dur} zoom={[1.1, 1.3]} x={[30, -30]} filter={RED} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 62% 48%, rgba(10,4,6,0.2) 0%, rgba(10,4,6,0.85) 70%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs><filter id="ng"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {ENT.map(([n, c], i) => {
          const at = cue('machine', c) + (i % 4) * 6;
          const p = prog(f, at, at + 20, easeOut);
          if (p <= 0) return null;
          const a = (i / ENT.length) * Math.PI * 2 + rot, x = cx + Math.cos(a) * 470, y = cy + Math.sin(a) * 300;
          return (
            <g key={n} opacity={p}>
              <line x1={x} y1={y} x2={cx} y2={cy} stroke={C.red} strokeOpacity={0.5} strokeWidth={1.5} />
              <line x1={x} y1={y} x2={cx} y2={cy} stroke="#ffb0a0" strokeWidth={3} strokeDasharray="6 40" strokeDashoffset={-f * 3} filter="url(#ng)" />
              <rect x={x - 80} y={y - 28} width={160} height={56} rx={10} fill="rgba(30,8,12,0.75)" stroke={C.red} strokeWidth={1.5} />
              <text x={x} y={y + 11} textAnchor="middle" fill="#FFE0E0" fontFamily="Bebas" fontSize={34} letterSpacing={3}>{n}</text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={90 + 4 * Math.sin(f / 8)} fill="rgba(20,10,4,0.85)" stroke={C.amber} strokeWidth={2} filter="url(#ng)" />
        <text x={cx} y={cy + 16} textAnchor="middle" fill={C.white} fontFamily="Bebas" fontSize={50} letterSpacing={4}>ENRON</text>
      </svg>
      <ChapterCard n={5} title="THE MACHINE" start={4} dur={cue('machine', 'Finance chief') - 6} color={C.red} />
      <LowerThird name="Andrew Fastow" role="Chief Financial Officer" start={cue('machine', 'Andrew')} dur={cue('machine', 'L J M') - cue('machine', 'Andrew') + 40} color={C.red} />
      <GlassCard start={hid - 4} style={{left: 120, top: 640, width: 560}} from="left">
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.red}}>OFF THE BOOKS</div>
        {['Debt moved off balance sheet', 'Losses reported as earnings'].map((t, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, opacity: prog(f, hid + i * 14, hid + i * 14 + 14)}}>
            <div style={{width: 10, height: 10, background: C.red}} /><div style={{fontFamily: F.serif, fontSize: 32, color: C.white}}>{t}</div>
          </div>
        ))}
      </GlassCard>
    </AbsoluteFill>
  );
};

/* 9 — COLLAPSE: red rain + crash chart + newspaper */
const EVENTS: [string, string, string][] = [['OCT 16', '$618M third-quarter loss', 'In October'], ['NOV 8', 'Five years of profits restated', 'Then it restated'], ['NOV 28', 'Stock falls below $1', 'The stock fell'], ['DEC 2', 'Chapter 11 bankruptcy', 'On December second']];
export const B9Collapse: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const c0 = cue('collapse', 'In October');
  const paper = cue('collapse', 'filed for bankruptcy', -4);
  const cp = prog(f, c0, cue('collapse', 'On December second') + 10, (x) => x);
  const price = interpolate(cp, [0, 0.35, 0.7, 1], [33.8, 9, 0.9, 0.26]);
  const np = prog(f, paper, paper + 22, easeOut);
  const fadeUI = interpolate(f, [paper - 10, paper + 10], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Clip src="s02_rain" dur={dur} zoom={[1.05, 1.2]} filter={`${RED} blur(${np * 6}px)`} />
      <Shade top={0.5} bottom={0.7} color="10,4,6" />
      <ChapterCard n={6} title="THE FALL" start={4} dur={c0 - 8} color={C.red} />
      <div style={{position: 'absolute', left: 120, top: 330, opacity: fadeUI}}>
        {EVENTS.map(([d, t, c]) => { const at = cue('collapse', c); const p = prog(f, at, at + 18, easeOut);
          return <div key={d} style={{display: 'flex', alignItems: 'baseline', gap: 26, marginBottom: 26, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
            <div style={{fontFamily: F.mono, fontSize: 26, color: C.red, width: 120}}>{d}</div><div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 44, color: C.white}}>{t}</div></div>; })}
      </div>
      <div style={{position: 'absolute', right: 90, top: 210, ...glass, padding: '26px 30px', opacity: prog(f, c0, c0 + 20) * fadeUI}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: 680}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 16, letterSpacing: 6, color: C.red}}>ENE · 2001</div>
          <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 64, color: C.white, fontVariantNumeric: 'tabular-nums'}}>${price.toFixed(2)}</div>
        </div>
        <LineChart id="crashB" data={ENE.filter(([x]) => x >= 2000.95)} xMin={2000.95} xMax={2001.93} yMax={90} w={560} h={300} p={cp} color={C.red} yTicks={[0, 30, 60, 90]} xTicks={[2001]} />
      </div>
      {f >= paper && (
        <AbsoluteFill style={{perspective: 1600, justifyContent: 'center', alignItems: 'center'}}>
          <div style={{transform: `translateY(${lerp(-900, 60, np) - prog(f, paper, dur, (x) => x) * 30}px) rotateX(${lerp(-50, 8, np)}deg) rotateZ(${lerp(-18, 3, np)}deg) scale(${0.56 + prog(f, paper, dur, (x) => x) * 0.06})`}}>
            <Newspaper headline="Enron Files for Bankruptcy" sub="Largest corporate failure in U.S. history leaves employees and investors with nothing" date="MONDAY, DECEMBER 3, 2001" />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 10 — AFTERMATH: shredder → gavel, fates in glass */
const FATES: [string, string, string, string][] = [['20,000', 'Jobs lost', 'Twenty thousand', C.white], ['ARTHUR ANDERSEN', 'Auditor · collapsed after shredding documents', 'Arthur Andersen', C.amber], ['JEFFREY SKILLING', 'Sentenced to 24 years', 'Skilling got', C.white], ['KENNETH LAY', 'Died in 2006, before sentencing', 'Ken Lay died', C.dim]];
export const B10After: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cut = cue('aftermath', 'Skilling got', -12);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={cut}><Clip src="s08_shred" dur={cut} from={10} zoom={[1.15, 1.3]} x={[-20, 20]} filter={`${COOL} brightness(0.6)`} /></Sequence>
      <Sequence from={cut}><Clip src="s12_court" dur={dur - cut} zoom={[1.08, 1.2]} filter={`${COOL} brightness(0.6)`} /></Sequence>
      <Shade top={0.5} bottom={0.7} left={0} />
      <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(6,8,13,0.85) 0%, rgba(6,8,13,0) 60%)'}} />
      <ChapterCard n={7} title="THE AFTERMATH" start={4} dur={cue('aftermath', 'Twenty') + 4} color={C.teal} />
      <div style={{position: 'absolute', right: 110, top: 220, width: 800, ...glass, padding: '10px 40px 20px'}}>
        {FATES.map(([a, b, c, col], i) => { const at = cue('aftermath', c, -4); const p = prog(f, at, at + 22, easeOut);
          return <div key={a} style={{borderTop: i ? `1px solid rgba(245,247,250,${0.2 * p})` : 'none', padding: '20px 0', opacity: 0.15 + 0.85 * p}}>
            <div style={{fontFamily: i === 0 ? F.serif : F.display, fontWeight: i === 0 ? 800 : 400, fontSize: i === 0 ? 88 : 58, letterSpacing: i === 0 ? 0 : 4, color: col, lineHeight: 1}}>{a}</div>
            <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 20, letterSpacing: 4, color: C.dim, marginTop: 6, textTransform: 'uppercase'}}>{b}</div></div>; })}
      </div>
    </AbsoluteFill>
  );
};

/* 11 — EPILOGUE */
export const B11Epilogue: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const q = cue('epilogue', 'It was about');
  const end = dur - 80;
  return (
    <AbsoluteFill>
      <Clip src="s10_aerial" dur={dur} zoom={[1.04, 1.16]} filter={`contrast(1.15) brightness(${lerp(0.8, 0.45, prog(f, q - 20, end))}) sepia(0.35) hue-rotate(160deg) saturate(0.6)`} />
      <Shade top={0.5} bottom={0.7} />
      <div style={{position: 'absolute', left: 120, top: 170}}>
        <Kicker text="Sarbanes–Oxley Act · 2002" start={cue('epilogue', 'Congress')} size={18} out={q - 20} />
        <div style={{marginTop: 16}}><RevealText text="New rules. New signatures." start={cue('epilogue', 'New rules')} size={64} out={q - 20} /></div>
      </div>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <RevealText text="When the story matters more than the truth." start={q} size={78} italic weight={500} align="center" stagger={5} out={end - 10} style={{maxWidth: 1300}} glow="0 0 40px rgba(0,0,0,0.8)" />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(0,0,0,${0.6 * prog(f, end - 10, end + 20)})`, opacity: interpolate(f, [dur - 25, dur - 2], [1, 0], clamp)}}>
        <div style={{opacity: prog(f, end, end + 20), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{fontFamily: F.display, fontSize: 120, letterSpacing: 30, color: C.white, marginRight: -30}}>NIGHT MARKET</div>
          <div style={{height: 2, width: 420 * prog(f, end + 6, end + 40, easeOut), background: C.amber, marginTop: 6}} />
          <div style={{marginTop: 22, fontFamily: F.sans, fontSize: 18, letterSpacing: 8, color: C.dim}}>ENRON · 1985 — 2001</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
