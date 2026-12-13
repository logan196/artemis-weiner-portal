
/* ---------- Gold Master #intro dismissal + scroll progress ---------- */
(function(){
  var intro = document.getElementById('intro');
  var prog = document.getElementById('progress');
  window.addEventListener('scroll', function(){
    if (!prog) return;
    var h = document.documentElement;
    var max = Math.max(1, h.scrollHeight - h.clientHeight);
    prog.style.width = (100 * h.scrollTop / max) + '%';
  }, { passive: true });

  if (!intro || !document.documentElement.classList.contains('intro-on')) return;
  var done = false;
  function dismiss() {
    if (done) return;
    done = true;
    intro.classList.add('out');
    document.documentElement.classList.remove('intro-on');
    try { sessionStorage.setItem('artemis_weiner_intro', '1'); } catch(e) {}
    setTimeout(function(){ if (intro) intro.style.display = 'none'; }, 760);
  }
  var skip = document.getElementById('skip');
  if (skip) skip.addEventListener('click', dismiss);
  setTimeout(dismiss, 3150);
})();


/* ---------- Live Interactive Hero Centerpiece: Weiner Before/After Compositional Wipe Canvas ---------- */
(function(){
  const cv = document.getElementById('heroCanvas');
  const rng = document.getElementById('wipeSlider');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let D = null, wipe = 0.52, pts = [], hov = null;

  function showTip(ev, h) {
    const t = document.getElementById('geneTip'); if (!t) return;
    t.innerHTML = h; t.style.display = 'block';
    const pad = 12;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + t.offsetWidth + pad > window.innerWidth) x = Math.max(pad, ev.clientX - t.offsetWidth - 14);
    if (y + t.offsetHeight + pad > window.innerHeight) y = Math.max(pad, ev.clientY - t.offsetHeight - 14);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { const t = document.getElementById('geneTip'); if (t) t.style.display = 'none'; }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    cv.width = Math.max(260, Math.round(rect.width * dpr));
    cv.height = Math.max(200, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (D) buildPts();
  }

  function buildPts() {
    const W = cv.getBoundingClientRect().width, H = cv.getBoundingClientRect().height;
    // Build real conserved hits + background genes to show Naive MT-skew vs Clean Conserved!
    const topILC = D.top_conserved_ilc3.slice(0, 12);
    const topJej = D.top_conserved_jej.slice(0, 14);
    pts = [];
    // Deterministic noisy false-positive swarm visible on LEFT (Before QC)
    let seed = 42;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    for (let i = 0; i < 110; i++) {
      pts.push({
        kind: 'noise',
        x: 24 + rnd() * (W - 48),
        y: 36 + rnd() * (H - 68),
        r: 2.6 + rnd() * 2.2,
        ph: rnd() * Math.PI * 2
      });
    }
    // Real conserved hits glowing crisply on RIGHT (After Nuclear-PC + Donor Collapse)
    topILC.forEach((g, i) => {
      const nx = 44 + ((Math.max(-5, Math.min(5.5, g.m_ilc3)) + 5) / 10.5) * (W - 88);
      const ny = H - 36 - ((Math.max(-3.5, Math.min(2.8, g.h_ilc3)) + 3.5) / 6.3) * (H - 72);
      pts.push({ kind: 'ilc3', g, x: nx, y: ny, r: 6.8, label: ['MTFP1','HIGD2A','ACSL3','SLAMF1'].includes(g.gene) });
    });
    topJej.forEach((g, i) => {
      const nx = 44 + ((Math.max(-3.5, Math.min(3.5, g.m_jej12)) + 3.5) / 7) * (W - 88);
      const ny = H - 36 - ((Math.max(-6.5, Math.min(4.5, g.h_jej)) + 6.5) / 11) * (H - 72);
      pts.push({ kind: 'jej', g, x: nx, y: ny, r: 5.8, label: ['KYNU','ALDH1A2','LPL'].includes(g.gene) });
    });
  }

  function frame(now) {
    const W = cv.getBoundingClientRect().width, H = cv.getBoundingClientRect().height;
    const splitX = Math.max(12, Math.min(W - 12, wipe * W));
    ctx.clearRect(0, 0, W, H);

    // LEFT SIDE: Before QC (red-tinted MT-rRNA compositional noise)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, splitX, H); ctx.clip();
    ctx.fillStyle = 'rgba(194,65,48,0.11)'; ctx.fillRect(0, 0, splitX, H);
    pts.filter(p => p.kind === 'noise').forEach(p => {
      const dy = Math.sin(now / 900 + p.ph) * 2.2;
      ctx.fillStyle = 'rgba(248,113,113,0.58)';
      ctx.beginPath(); ctx.arc(p.x, p.y + dy, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
    ctx.fillText('BEFORE QC · 3,704 DEGs', 12, 20);
    ctx.restore();

    // RIGHT SIDE: After Nuclear-PC + Donor Collapse (clean conserved hits)
    ctx.save();
    ctx.beginPath(); ctx.rect(splitX, 0, W - splitX, H); ctx.clip();
    ctx.fillStyle = 'rgba(20,107,104,0.12)'; ctx.fillRect(splitX, 0, W - splitX, H);
    // Faint zero lines
    ctx.strokeStyle = 'rgba(159,195,200,0.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(W/2, 26); ctx.lineTo(W/2, H - 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, H/2); ctx.lineTo(W - 20, H/2); ctx.stroke();
    pts.filter(p => p.kind !== 'noise').forEach(p => {
      const isHov = hov === p;
      const col = p.kind === 'ilc3' ? '#fbbf24' : '#4ecdc4';
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = isHov ? 14 : 7;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, isHov ? 9 : p.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f242c'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
      if (p.label) {
        ctx.fillStyle = p.kind === 'ilc3' ? '#fde68a' : '#99f6e4';
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        const lx = p.g.gene === 'SLAMF1' ? p.x - 46 : p.x + 9; const ly = p.g.gene === 'SLAMF1' ? p.y - 10 : (p.g.gene === 'ACSL3' ? p.y + 15 : p.y + 3); ctx.fillText(p.g.gene, lx, ly);
      }
    });
    ctx.fillStyle = '#5eead4'; ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('AFTER QC · 52 ILC3 + 330 Jej', W - 12, 20);
    ctx.textAlign = 'left';
    ctx.restore();

    // Glowing Wipe Handle Line
    ctx.save();
    ctx.shadowColor = '#4ecdc4'; ctx.shadowBlur = 10;
    ctx.strokeStyle = '#e4eef0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(splitX, 0); ctx.lineTo(splitX, H); ctx.stroke();
    ctx.fillStyle = '#146b68'; ctx.beginPath(); ctx.arc(splitX, H / 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('↔', splitX, H / 2 + 3.5);
    ctx.textAlign = 'left';
    ctx.restore();

    requestAnimationFrame(frame);
  }

  function updateWipe(val) {
    wipe = Math.max(0.04, Math.min(0.96, val));
    if (rng) rng.value = Math.round(wipe * 100);
  }
  if (rng) rng.addEventListener('input', e => updateWipe(Number(e.target.value) / 100));

  let dragging = false;
  cv.addEventListener('pointerdown', ev => { dragging = true; const r = cv.getBoundingClientRect(); updateWipe((ev.clientX - r.left) / r.width); });
  window.addEventListener('pointerup', () => { dragging = false; });
  cv.addEventListener('mousemove', ev => {
    const r = cv.getBoundingClientRect();
    const mx = ev.clientX - r.left, my = ev.clientY - r.top;
    if (dragging) { updateWipe(mx / r.width); return; }
    let best = null, bd = 16;
    pts.filter(p => p.kind !== 'noise').forEach(p => {
      if (p.x >= wipe * r.width) {
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < bd) { bd = d; best = p; }
      }
    });
    hov = best;
    if (best) {
      const g = best.g;
      if (best.kind === 'ilc3') {
        showTip(ev, `<div class="gt-name">${g.gene} (Conserved ILC3)</div>` +
          `<div>Mouse HFD: <b>${g.m_ilc3}</b> · Human Obese: <b>${g.h_ilc3}</b></div>` +
          `<div>Germ-Free: ${g.gf} · NAC Rescue: ${g.nac === null ? '—' : g.nac}</div>`);
      } else {
        showTip(ev, `<div class="gt-name">${g.gene} (Conserved Jejunum)</div>` +
          `<div>Mouse 12W DIO: <b>${g.m_jej12}</b> · Human Obese: <b>${g.h_jej}</b></div>`);
      }
    } else hideTip();
  });
  cv.addEventListener('mouseleave', () => { hov = null; hideTip(); });

  fetch('data.json').then(r => r.json()).then(data => {
    D = data;
    resize();
    window.addEventListener('resize', resize);
    document.querySelectorAll('[data-wipe]').forEach(b => {
      b.addEventListener('click', () => {
        updateWipe(Number(b.dataset.wipe));
        document.querySelectorAll('[data-wipe]').forEach(x => x.classList.toggle('on', x === b));
      });
    });
    requestAnimationFrame(frame);
  });
})();

(function(){
  const PAL = {
    'Conserved Mouse+Human Jejunum': '#146b68',
    'Mouse-only / discordant': '#c24130',
    'ILC3 Identity & Effector': '#2563eb',
    'Mitochondrial OXPHOS & Stress': '#8b5cf6',
    'ER Stress / UPR & Apoptosis': '#d97706',
    'Fatty-Acid & Lipid Uptake': '#a97014',
    'Inflammatory & MNP Axis': '#e11d48',
    'Other expressed ortholog': '#94a3b8'
  };
  const cfgBase = { responsive: true, displayModeBar: false };
  const layoutBase = {
    paper_bgcolor: '#ffffff', plot_bgcolor: '#fbfaf6',
    font: { family: 'Plus Jakarta Sans, sans-serif', color: '#16202a', size: 12 },
    margin: { t: 26, r: 18, b: 56, l: 56 }
  };

  function showTip(ev, htmlStr) {
    const t = document.getElementById('geneTip');
    if (!t) return;
    t.innerHTML = htmlStr; t.style.display = 'block';
    const pad = 12;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + t.offsetWidth + pad > window.innerWidth) x = Math.max(pad, ev.clientX - t.offsetWidth - 14);
    if (y + t.offsetHeight + pad > window.innerHeight) y = Math.max(pad, ev.clientY - t.offsetHeight - 14);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { const t = document.getElementById('geneTip'); if (t) t.style.display = 'none'; }

  fetch('data.json').then(r => r.json()).then(D => {
    let qcView = 'deg';
    function drawQC() {
      const ca = D.compositional_audit;
      if (qcView === 'deg') {
        Plotly.react('chartQC', [
          {
            name: 'Nominal p < 0.05 & |LFC| ≥ 1',
            x: ['Naive Total-Lib<br>(17 raw)', 'Nuclear PC Only<br>(17 raw)', 'Nuclear PC +<br>Donor Collapse (10)'],
            y: [ca.human_ilc3_naive_p05_lfc1, ca.human_ilc3_clean_raw_p05_lfc1, ca.human_ilc3_clean_donor_p05_lfc1],
            type: 'bar', marker: { color: ['#c24130', '#a97014', '#146b68'] },
            text: [ca.human_ilc3_naive_p05_lfc1, ca.human_ilc3_clean_raw_p05_lfc1, ca.human_ilc3_clean_donor_p05_lfc1].map(v => v.toLocaleString()),
            textposition: 'outside'
          },
          {
            name: 'FDR < 0.10',
            x: ['Naive Total-Lib<br>(17 raw)', 'Nuclear PC Only<br>(17 raw)', 'Nuclear PC +<br>Donor Collapse (10)'],
            y: [ca.human_ilc3_naive_fdr10, null, ca.human_ilc3_clean_donor_fdr10],
            type: 'bar', marker: { color: '#243b53' },
            text: [ca.human_ilc3_naive_fdr10.toLocaleString(), '', ca.human_ilc3_clean_donor_fdr10.toLocaleString()],
            textposition: 'outside'
          }
        ], {
          ...layoutBase, barmode: 'group',
          yaxis: { title: 'Human Obese vs Lean ILC3 DEGs', range: [0, 4400], gridcolor: '#eeeae0' },
          legend: { orientation: 'h', y: -0.26, x: 0 },
          margin: { t: 24, r: 16, b: 88, l: 60 }
        }, cfgBase);
      } else {
        const ilc3S = D.human_samples_qc.filter(s => s.cell === 'ILC3').sort((a,b) => b.mt_pct - a.mt_pct);
        Plotly.react('chartQC', [{
          x: ilc3S.map(s => s.sample.replace('Human_ILC3_', '')),
          y: ilc3S.map(s => s.mt_pct),
          type: 'bar',
          marker: { color: ilc3S.map(s => s.cond === 'Lean' ? '#146b68' : '#c24130') },
          text: ilc3S.map(s => s.mt_pct + '%'), textposition: 'outside',
          hovertemplate: '<b>%{x}</b><br>MT-* Read Share: %{y:.1f}%<extra></extra>'
        }], {
          ...layoutBase, showlegend: false,
          xaxis: { tickangle: -32 },
          yaxis: { title: 'Mitochondrial (MT-*) % of Total Reads', range: [0, 102], gridcolor: '#eeeae0' },
          margin: { t: 22, r: 16, b: 92, l: 58 }
        }, cfgBase);
      }
    }
    drawQC();
    document.querySelectorAll('[data-qcview]').forEach(btn => {
      btn.addEventListener('click', () => {
        qcView = btn.dataset.qcview;
        document.querySelectorAll('[data-qcview]').forEach(b => b.classList.toggle('on', b === btn));
        drawQC();
      });
    });

    const cs = D.cross_species_audit;
    Plotly.react('chartModels', [{
      x: ['Jejunum<br>12W DIO', 'Jejunum<br>1W HFD', 'Jejunum<br>12W Ob/Ob', 'Sorted ILC3<br>Conv HFD', 'Sorted MNP<br>HFD'],
      y: [cs.jej_12w_dio_r, cs.jej_1w_r, cs.jej_12w_ob_r, cs.ilc3_r_all, cs.mnp_r_all],
      type: 'bar',
      marker: { color: ['#146b68', '#94a3b8', '#c24130', '#a97014', '#64748b'] },
      text: [cs.jej_12w_dio_r, cs.jej_1w_r, cs.jej_12w_ob_r, cs.ilc3_r_all, cs.mnp_r_all].map(v => (v >= 0 ? '+' : '') + v.toFixed(3)),
      textposition: 'outside',
      hovertemplate: '<b>%{x}</b><br>Genome-wide Pearson r vs matched Human: %{y:+.3f}<extra></extra>'
    }], {
      ...layoutBase, showlegend: false,
      yaxis: { title: 'Cross-Species Pearson r', range: [-0.28, 0.26], zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      margin: { t: 22, r: 16, b: 68, l: 56 }
    }, cfgBase);

    Plotly.react('chartRegions', [
      { name: '1W HFD ILC3 Module', x: D.regions.map(r => r.region), y: D.regions.map(r => r.ilc3_1w), type: 'bar', marker: { color: '#a97014' } },
      { name: '12W DIO ILC3 Module', x: D.regions.map(r => r.region), y: D.regions.map(r => r.ilc3_12w), type: 'bar', marker: { color: '#c24130' } },
      { name: '12W DIO Lipid Uptake', x: D.regions.map(r => r.region), y: D.regions.map(r => r.lipid_12w), type: 'bar', marker: { color: '#146b68' } }
    ], {
      ...layoutBase, barmode: 'group',
      yaxis: { title: 'Mean Module Log2FC (HFD vs CD)', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      legend: { orientation: 'h', y: -0.26, x: 0, font: { size: 11 } },
      margin: { t: 18, r: 16, b: 86, l: 56 }
    }, cfgBase);

    const topI = D.top_conserved_ilc3.filter(x => ['MTFP1','HIGD2A','ACSL3','SLAMF1','BUD31','MYO7B','TMEM230','TBC1D8B','NUP54'].includes(x.gene));
    Plotly.react('chartRescue', [
      { name: 'Mouse Conv HFD ILC3', x: topI.map(r => r.gene), y: topI.map(r => r.m_ilc3), type: 'bar', marker: { color: '#c24130' } },
      { name: 'Human Obese ILC3 (10 donors)', x: topI.map(r => r.gene), y: topI.map(r => r.h_ilc3), type: 'bar', marker: { color: '#243b53' } },
      { name: 'Mouse Germ-Free HFD ILC3', x: topI.map(r => r.gene), y: topI.map(r => r.gf), type: 'bar', marker: { color: '#a97014' } },
      { name: 'Mouse NAC Rescue (NAC vs Water)', x: topI.map(r => r.gene), y: topI.map(r => r.nac === null ? 0 : r.nac), type: 'bar', marker: { color: '#146b68' } }
    ], {
      ...layoutBase, barmode: 'group',
      yaxis: { title: 'Log2 Fold-Change', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      xaxis: { tickangle: -18 },
      legend: { orientation: 'h', y: -0.28, x: 0, font: { size: 11 } },
      margin: { t: 18, r: 16, b: 92, l: 56 }
    }, cfgBase);

    const cats = [...new Set(D.explorer.map(r => r.cat))];
    let activeCat = null, searchQ = '', sortBy = 'hjp';
    const pillWrap = document.getElementById('catPills');
    function renderPills() {
      if (!pillWrap.children.length) {
        cats.forEach(c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.dataset.cat = c;
          b.textContent = c;
          b.addEventListener('click', () => { activeCat = (activeCat === c) ? null : c; renderPills(); renderExplorer(); });
          pillWrap.appendChild(b);
        });
      }
      [...pillWrap.children].forEach(b => {
        const c = b.dataset.cat;
        b.className = 'chip' + (activeCat === c ? ' on' : (activeCat ? ' dim' : ''));
      });
    }
    function filteredRows() {
      let rows = D.explorer.filter(r => (!activeCat || r.cat === activeCat) && (!searchQ || r.g.toLowerCase().includes(searchQ)));
      if (sortBy === 'hjp') rows.sort((a,b) => a.hjp - b.hjp);
      else if (sortBy === 'hj_abs') rows.sort((a,b) => Math.abs(b.hj) - Math.abs(a.hj));
      else if (sortBy === 'mj12_abs') rows.sort((a,b) => Math.abs(b.mj12) - Math.abs(a.mj12));
      else if (sortBy === 'ilc3') rows.sort((a,b) => Math.abs((b.hi||0)) - Math.abs((a.hi||0)));
      return rows;
    }
    function renderExplorer() {
      const rows = filteredRows();
      const byCat = {};
      rows.forEach(r => {
        if (!byCat[r.cat]) byCat[r.cat] = { x: [], y: [], text: [] };
        byCat[r.cat].x.push(r.mj12); byCat[r.cat].y.push(r.hj);
        byCat[r.cat].text.push(
          `<b>${r.g}</b> (${r.cat})<br>Mouse 12W DIO Jejunum: ${r.mj12 >= 0 ? '+' : ''}${r.mj12} (p=${r.mjp})<br>` +
          `Human Obese Jejunum: ${r.hj >= 0 ? '+' : ''}${r.hj} (p=${r.hjp})<br>` +
          `Mouse 1W HFD Jejunum: ${r.mj1 >= 0 ? '+' : ''}${r.mj1}` +
          (r.hi !== null ? `<br>Sorted ILC3: Mouse ${r.mi} | Human ${r.hi}` : '')
        );
      });
      Plotly.react('chartExplorer', Object.entries(byCat).map(([cat, g]) => ({
        name: cat, x: g.x, y: g.y, text: g.text, hoverinfo: 'text',
        mode: 'markers', type: 'scatter',
        marker: { size: cat === 'Other expressed ortholog' ? 7 : 10, color: PAL[cat] || '#64748b', opacity: 0.88, line: { width: 1, color: '#fff' } }
      })), {
        ...layoutBase,
        xaxis: { title: 'Mouse 12W DIO Jejunum (HFD vs CD) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
        yaxis: { title: 'Human Obese vs Lean Jejunum (n=11) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
        legend: { orientation: 'h', y: -0.30, x: 0, font: { size: 11 } },
        margin: { t: 16, r: 16, b: 96, l: 58 }
      }, cfgBase);

      const tb = document.getElementById('geneTbody');
      tb.innerHTML = rows.slice(0, 80).map(r => `
        <tr data-g="${r.g}">
          <td class="mono"><strong>${r.g}</strong></td>
          <td>${r.cat}</td>
          <td class="mono ${r.mj12 < 0 ? 'neg' : 'pos'}">${r.mj12 >= 0 ? '+' : ''}${r.mj12.toFixed(2)}</td>
          <td class="mono ${r.hj < 0 ? 'neg' : 'pos'}">${r.hj >= 0 ? '+' : ''}${r.hj.toFixed(2)}</td>
          <td class="mono">${r.hjp < 0.0001 ? '<1e-4' : r.hjp.toFixed(4)}</td>
          <td class="mono">${r.mi === null ? '—' : (r.mi >= 0 ? '+' : '') + r.mi.toFixed(2)}</td>
          <td class="mono">${r.hi === null ? '—' : (r.hi >= 0 ? '+' : '') + r.hi.toFixed(2)}</td>
        </tr>`).join('');
      tb.querySelectorAll('tr').forEach(tr => {
        const gObj = rows.find(x => x.g === tr.dataset.g);
        tr.addEventListener('mousemove', ev => showTip(ev,
          `<div class="gt-name">${gObj.g}</div><div>${gObj.cat}</div>` +
          `<div>Mouse 12W Jejunum: <b>${gObj.mj12 >= 0 ? '+' : ''}${gObj.mj12}</b> · 1W: ${gObj.mj1}</div>` +
          `<div>Human Obese Jejunum: <b>${gObj.hj >= 0 ? '+' : ''}${gObj.hj}</b> (p=${gObj.hjp})</div>` +
          `<div>Sorted ILC3 (Mouse / Human): ${gObj.mi === null ? '—' : gObj.mi} / ${gObj.hi === null ? '—' : gObj.hi}</div>`
        ));
        tr.addEventListener('mouseleave', hideTip);
      });
      document.getElementById('explorerCount').textContent =
        `Showing ${Math.min(rows.length, 80)} of ${rows.length} matching orthologs (${D.explorer.length} curated from 15,748 nuclear protein-coding orthologs across 270 libraries).`;
    }
    document.getElementById('geneSearch').addEventListener('input', e => { searchQ = e.target.value.trim().toLowerCase(); renderExplorer(); });
    document.getElementById('sortSel').addEventListener('change', e => { sortBy = e.target.value; renderExplorer(); });
    document.getElementById('resetExBtn').addEventListener('click', () => {
      activeCat = null; searchQ = ''; sortBy = 'hjp';
      document.getElementById('geneSearch').value = ''; document.getElementById('sortSel').value = 'hjp';
      renderPills(); renderExplorer();
    });
    renderPills(); renderExplorer();
  });
})();
