/* Repair vs. Replace: cost model. Pure functions, no DOM, no globals except RVR.
   The page (index.html) only draws what this returns. To add another trade later,
   reuse this file with that trade's defaults; the math is the same.
   Model rules (do not change without a review):
   - one replacement roof per path; no credit for leftover roof life
   - each repair buys `yearsPer` years; each repair may fail (expected damage = damage × failChance)
   - prices rise `growth`% a year
   - the comparison ends at the last loan payment on either path */
(function(root){
  const DEFAULTS = {replaceCost:20000, roofAge:15, roofLife:20, growth:5, repair1:3000, repairInc:500, yearsPer:3, maxRepairs:2, horizon:20, damage:1000, failChance:25, deck:0, finRoof:1, finRepair:0, apr:8, term:10, down:0};

  function pmt(P, aprPct, years){
    const r = aprPct/100/12, n = years*12;
    return r === 0 ? P/n : P*r/(1 - Math.pow(1+r, -n));
  }
  function roofPrice(s, t){ return s.replaceCost * Math.pow(1 + s.growth/100, t); }
  function roofsFrom(s, t0, fin){
    return [{t:t0, amount:roofPrice(s,t0), fin, kind:'roof', label:'Replacement'}]; // one replacement per path
  }
  function buildPaths(s){
    const now = roofsFrom(s, 0, !!s.finRoof);
    const patch = [];
    for(let i=0;i<s.maxRepairs;i++){
      const t = i*s.yearsPer;
      patch.push({t, amount:s.repair1 + i*s.repairInc, fin:!!s.finRepair, kind:'repair', label:'Repair '+(i+1)});
    }
    const dmg = s.damage * s.failChance / 100;
    if(dmg > 0) for(let i=0;i<s.maxRepairs;i++){
      const t = (i+1)*s.yearsPer;
      patch.push({t, amount:dmg, fin:false, kind:'damage', label:'Water damage, repair '+(i+1)+' fails'});
    }
    const tr = s.maxRepairs*s.yearsPer;
    // optional, default 0: hidden decking rot that builds up while the roof is patched (an estimate)
    if(s.deck > 0 && tr > 0) patch.push({t:tr, amount:s.deck*tr, fin:false, kind:'deck', label:'Rotted decking replaced (estimate)'});
    patch.push(...roofsFrom(s, tr, !!s.finRoof));
    return {now, patch};
  }
  // total paid on a list of purchases by a given month (cash up front, loans month by month)
  function cum(list, month, inclusive, s){
    let y = 0;
    for(const p of list){
      const pm = p.t*12;
      if(month < pm || (!inclusive && month === pm)) continue;
      if(!p.fin) y += p.amount;
      else y += p.amount*s.down/100 + pmt(p.amount*(1 - s.down/100), s.apr, s.term) * Math.min(month - pm, s.term*12);
    }
    return y;
  }
  function compute(s){
    const {now, patch} = buildPaths(s);
    const E = Math.max(1, ...[...now, ...patch].map(p => p.t + (p.fin ? s.term : 0)));
    const totNow = cum(now, E*12, true, s), totPatch = cum(patch, E*12, true, s);
    return {now, patch, totNow, totPatch, E, diff: totPatch - totNow};
  }
  // Where the gap between the two paths comes from. The parts add up exactly to diff.
  function breakdown(s){
    const r = compute(s), M = r.E*12, sum = l => cum(l, M, true, s);
    const repairs = sum(r.patch.filter(p => p.kind === 'repair'));
    const damage = sum(r.patch.filter(p => p.kind === 'damage'));
    const deck = sum(r.patch.filter(p => p.kind === 'deck'));
    const rp = r.patch.find(p => p.kind === 'roof'), rn = r.now.find(p => p.kind === 'roof');
    const priceUp = rp.amount - rn.amount;
    const roofPaidGap = sum([rp]) - sum([rn]);
    const interest = roofPaidGap - priceUp; // extra loan interest on the pricier, later roof
    return {E:r.E, diff:r.diff, repairs, damage, deck, priceUp, interest, waitYears:rp.t};
  }
  // How much the gap moves if ONE input is set anywhere from lo to hi, the rest kept as entered.
  // Uses compute() as is; the model rules above do not change. Samples the range because the
  // gap is not always monotonic. Returns the smallest and largest gap (repair path minus replace now).
  function gapRange(s, key, lo, hi, step){
    const n = Math.max(1, Math.round((hi - lo) / (step || (hi - lo) / 20)));
    let min = Infinity, max = -Infinity, atLo = 0, atHi = 0;
    for(let i = 0; i <= n; i++){
      const v = i === n ? hi : lo + i*(hi - lo)/n;
      const d = compute(Object.assign({}, s, {[key]:v})).diff;
      if(i === 0) atLo = d; if(i === n) atHi = d;
      min = Math.min(min, d); max = Math.max(max, d);
    }
    return {key, lo, hi, min, max, atLo, atHi, cur:compute(s).diff};
  }
  const RVR = {DEFAULTS, pmt, roofPrice, buildPaths, cum, compute, breakdown, gapRange};
  // built-in check: default inputs must give the published answer
  RVR.selfTest = function(){
    const d = Math.round(compute(DEFAULTS).diff), b = breakdown(DEFAULTS);
    const parts = b.repairs + b.damage + b.deck + b.priceUp + b.interest;
    const ok = d === 16903 && Math.abs(parts - b.diff) < 0.01;
    if(!ok) console.error('RVR model self-test failed: default diff', d, 'parts', parts);
    return ok;
  };
  root.RVR = RVR;
})(typeof window !== 'undefined' ? window : globalThis);
