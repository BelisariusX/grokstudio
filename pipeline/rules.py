"""Pre-build validation of a story against LESSONS.md. Returns (errors, warnings)."""
import re
from urllib.parse import urlparse
FORBID=['crowd','audience','paparazzi','photographers','cameras flashing','spectators','people with cameras']
NUMERIC=('bignumber','chart','quote')
def validate(S,index):
    E,Wn=[],[]
    for i,s in enumerate(S):
        t=s['type']; tag=f'scene {i} ({t})'
        vo=s.get('vo','')
        if re.search(r'\s-\w|\w- |\s{2,}',vo): E.append(f'{tag}: suspicious hyphen/spacing in narration: {vo!r}')
        if t=='footage' or s.get('shots_spec'):
            for sh in s.get('shots_spec',[]):
                if not sh.get('shows'): E.append(f'{tag}: shot without `shows` description')
                seg=sh.get('seg')
                if seg is None or seg>=len(index): E.append(f'{tag}: bad seg {seg}')
                elif not index[seg]['clean']: E.append(f'{tag}: seg {seg} has no clean window (glitchy source)')
            if t=='footage' and not s.get('shots_spec'): E.append(f'{tag}: footage without shots_spec')
            if s.get('flash'): E.append(f'{tag}: flash effect is banned (R1)')
        if t in NUMERIC:
            src=s.get('sources',[])
            if len(src)<2:
                if len(src)==1 and 'nintendo.co.jp/ir' in src[0]: Wn.append(f'{tag}: single official IR source')
                else: E.append(f'{tag}: needs >=2 sources, has {len(src)}')
            elif len({urlparse(u).netloc for u in src})<2: Wn.append(f'{tag}: sources are all from one domain')
        p=s.get('prompt')
        if p is not None:
            if len(p.split())<25: E.append(f'{tag}: prompt too short ({len(p.split())} words, need >=25)')
            for w in FORBID:
                if w in p.lower(): E.append(f'{tag}: forbidden prompt word {w!r} (few people, no crowds)')
            m=re.findall(r'\b(\d+|two|three|four|five|six|several|many|group of)\s+(people|men|women|kids|children|persons)',p.lower())
            for n,_ in m:
                if n in('four','five','six','several','many','group of') or (n.isdigit() and int(n)>3): E.append(f'{tag}: too many people in prompt ({n})')
    return E,Wn
