/* Tracé de graphes scientifiques sur <canvas> (sans dépendance) */
(function () {
  function nice(range, round) {
    const exp = Math.floor(Math.log10(range)), f = range / Math.pow(10, exp);
    let nf; if (round) nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10; else nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
    return nf * Math.pow(10, exp);
  }
  function ticks(min, max, n = 6) {
    if (min === max) { min -= 1; max += 1; }
    const step = nice(nice(max - min, false) / (n - 1), true);
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const out = []; for (let v = lo; v <= hi + step * .5; v += step) out.push(+v.toPrecision(12));
    return { lo, hi, step, out };
  }
  function fmtTick(v, step) {
    if (Math.abs(step) < 0.0001 && v !== 0) return v.toExponential(1).replace(".", ",");
    const d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    return v.toLocaleString("fr-FR", { minimumFractionDigits: Math.min(d, 4), maximumFractionDigits: Math.min(d, 4) });
  }

  function draw(canvas, spec, opts = {}) {
    const dark = !!opts.dark;
    const dpr = opts.dpr || Math.min(window.devicePixelRatio || 1, 2);
    const W = opts.width || canvas.clientWidth || 640, Hh = opts.height || canvas.clientHeight || 340;
    canvas.width = W * dpr; canvas.height = Hh * dpr;
    const g = canvas.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = dark ? "#0a1a32" : "#fff"; g.fillRect(0, 0, W, Hh);
    const pad = { l: 66, r: 18, t: 18, b: 52 };
    const all = [];
    (spec.series || []).forEach(s => s.points.forEach(p => all.push(p)));
    (spec.curves || []).forEach(s => s.points.forEach(p => all.push(p)));
    if (!all.length) {
      g.fillStyle = dark ? "#9cb9d4" : "#8a97ab"; g.font = "600 14px sans-serif"; g.textAlign = "center";
      g.fillText("Aucune mesure à tracer", W / 2, Hh / 2); return;
    }
    let xmin = spec.xmin ?? Math.min(...all.map(p => p[0])), xmax = spec.xmax ?? Math.max(...all.map(p => p[0]));
    let ymin = spec.ymin ?? Math.min(...all.map(p => p[1])), ymax = spec.ymax ?? Math.max(...all.map(p => p[1]));
    if (spec.zeroX && xmin > 0) xmin = 0; if (spec.zeroY && ymin > 0) ymin = 0;
    const tx = ticks(xmin, xmax), ty = ticks(ymin, ymax);
    const X = v => pad.l + (v - tx.lo) / (tx.hi - tx.lo) * (W - pad.l - pad.r);
    const Y = v => Hh - pad.b - (v - ty.lo) / (ty.hi - ty.lo) * (Hh - pad.t - pad.b);

    // grille
    g.strokeStyle = dark ? "#25415f" : "#edf1f6"; g.lineWidth = 1; g.font = "500 11.5px 'JetBrains Mono', monospace"; g.fillStyle = dark ? "#a9c3de" : "#6b7a90";
    g.textAlign = "center"; g.textBaseline = "top";
    tx.out.forEach(v => { g.beginPath(); g.moveTo(X(v), pad.t); g.lineTo(X(v), Hh - pad.b); g.stroke(); g.fillText(fmtTick(v, tx.step), X(v), Hh - pad.b + 7); });
    g.textAlign = "right"; g.textBaseline = "middle";
    ty.out.forEach(v => { g.beginPath(); g.moveTo(pad.l, Y(v)); g.lineTo(W - pad.r, Y(v)); g.stroke(); g.fillText(fmtTick(v, ty.step), pad.l - 8, Y(v)); });
    // axes
    g.strokeStyle = dark ? "#7ca5cd" : "#8a97ab"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(pad.l, pad.t); g.lineTo(pad.l, Hh - pad.b); g.lineTo(W - pad.r, Hh - pad.b); g.stroke();
    g.fillStyle = dark ? "#e4f4ff" : "#15233a"; g.font = "700 12.5px 'Plus Jakarta Sans', sans-serif"; g.textAlign = "center"; g.textBaseline = "bottom";
    g.fillText(spec.xLabel || "", (pad.l + W - pad.r) / 2, Hh - 8);
    g.save(); g.translate(16, (pad.t + Hh - pad.b) / 2); g.rotate(-Math.PI / 2); g.textBaseline = "top"; g.fillText(spec.yLabel || "", 0, 0); g.restore();

    g.save(); g.beginPath(); g.rect(pad.l, pad.t, W - pad.l - pad.r, Hh - pad.t - pad.b); g.clip();
    // droites de régression
    (spec.lines || []).forEach(L => {
      g.strokeStyle = L.color || "#f2b31b"; g.lineWidth = 2; g.setLineDash(L.dash ? [6, 5] : []);
      g.beginPath(); g.moveTo(X(tx.lo), Y(L.a * tx.lo + L.b)); g.lineTo(X(tx.hi), Y(L.a * tx.hi + L.b)); g.stroke(); g.setLineDash([]);
    });
    // courbes
    (spec.curves || []).forEach(c => {
      g.strokeStyle = c.color || "#13a8bb"; g.lineWidth = c.width || 2; g.setLineDash(c.dash ? [5, 4] : []);
      g.beginPath(); c.points.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.setLineDash([]);
    });
    // verticales
    (spec.vlines || []).forEach(v => {
      g.strokeStyle = v.color || "#dc2626"; g.lineWidth = 1.5; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(X(v.x), pad.t); g.lineTo(X(v.x), Hh - pad.b); g.stroke(); g.setLineDash([]);
      if (v.label) { g.fillStyle = v.color || "#dc2626"; g.font = "700 11.5px sans-serif"; g.textAlign = "left"; g.textBaseline = "top"; g.fillText(v.label, X(v.x) + 5, pad.t + 4 + (v.row || 0) * 16); }
    });
    // points
    (spec.series || []).forEach(s => {
      const c = s.color || "#0e3a66";
      if (s.join) { g.strokeStyle = c; g.lineWidth = 1.4; g.globalAlpha = .55; g.beginPath(); s.points.slice().sort((a, b) => a[0] - b[0]).forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.globalAlpha = 1; }
      s.points.forEach(p => {
        g.fillStyle = dark ? "#0a1a32" : "#fff"; g.strokeStyle = c; g.lineWidth = 2;
        g.beginPath(); g.arc(X(p[0]), Y(p[1]), 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(X(p[0]), Y(p[1]), 1.6, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      });
    });
    g.restore();
    // légende
    const leg = [].concat((spec.series || []).filter(s => s.name).map(s => ({ n: s.name, c: s.color || "#0e3a66", pt: true })),
      (spec.lines || []).filter(s => s.label).map(s => ({ n: s.label, c: s.color || "#f2b31b" })),
      (spec.curves || []).filter(s => s.name).map(s => ({ n: s.name, c: s.color || "#13a8bb" })));
    if (leg.length) {
      g.font = "600 11.5px sans-serif"; g.textBaseline = "middle"; g.textAlign = "left";
      let y = pad.t + 10; const x0 = spec.legendLeft ? pad.l + 12 : W - pad.r - 10 - Math.max(...leg.map(l => g.measureText(l.n).width)) - 26;
      g.fillStyle = dark ? "rgba(14,38,68,.92)" : "rgba(255,255,255,.88)"; g.fillRect(x0 - 8, pad.t + 2, Math.max(...leg.map(l => g.measureText(l.n).width)) + 40, leg.length * 18 + 8);
      leg.forEach(l => {
        if (l.pt) { g.strokeStyle = l.c; g.lineWidth = 2; g.beginPath(); g.arc(x0 + 8, y, 4, 0, 7); g.stroke(); }
        else { g.strokeStyle = l.c; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 16, y); g.stroke(); }
        g.fillStyle = dark ? "#e3f4ff" : "#15233a"; g.fillText(l.n, x0 + 24, y); y += 18;
      });
    }
  }

  function linreg(pts) {
    const n = pts.length; if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; });
    const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-15) return null;
    const a = (n * sxy - sx * sy) / d, b = (sy - a * sx) / n;
    const r = (n * sxy - sx * sy) / Math.sqrt(d * (n * syy - sy * sy) || 1);
    return { a, b, r2: r * r, n };
  }
  window.Plot = { draw, linreg };
})();
