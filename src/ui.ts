export const INDEX_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SolRotate v1.2 — Solana Long-Tail Sector Rotation & Media Terminal</title>
  <style>
    :root {
      --bg: #070b14;
      --card: #0e1628;
      --border: #1e2d4a;
      --text: #e6edf7;
      --muted: #8fa3c4;
      --green: #14f195;
      --purple: #9945ff;
      --amber: #f59e0b;
      --red: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top right, rgba(153,69,255,0.12), transparent 40%),
                  radial-gradient(circle at top left, rgba(20,241,149,0.08), transparent 35%),
                  var(--bg);
      color: var(--text);
      min-height: 100vh;
      padding: 24px 20px 60px;
    }
    .container { max-width: 1220px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 16px; margin-bottom: 24px; padding-bottom: 18px; border-bottom: 1px solid var(--border);
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo {
      width: 40px; height: 40px; border-radius: 10px;
      background: linear-gradient(135deg, var(--green), var(--purple));
      display: grid; place-items: center; font-weight: 800; color: #050810; font-size: 18px;
    }
    h1 { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
    .sub { color: var(--muted); font-size: 13px; margin-top: 2px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button, a.btn {
      border: 1px solid var(--border); background: var(--card); color: var(--text);
      padding: 9px 13px; border-radius: 8px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: all 0.15s ease; text-decoration: none; display: inline-flex; align-items: center;
    }
    button:hover, a.btn:hover { border-color: var(--green); transform: translateY(-1px); }
    button.primary {
      background: linear-gradient(135deg, var(--green), #0fd180);
      color: #04100b; border: none;
    }
    button.purple {
      background: linear-gradient(135deg, var(--purple), #7b2ce0);
      color: #fff; border: none;
    }
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px; margin-bottom: 20px;
    }
    .stat-card {
      background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px;
    }
    .stat-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .stat-val { font-size: 24px; font-weight: 800; margin-top: 6px; }
    .stat-sub { font-size: 12px; color: var(--green); margin-top: 4px; }
    .main-grid { display: grid; grid-template-columns: 1.55fr 1fr; gap: 18px; }
    @media (max-width: 920px) { .main-grid { grid-template-columns: 1fr; } }
    .panel {
      background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px;
      margin-bottom: 18px;
    }
    .panel-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 10px;
    }
    .panel-title { font-size: 15px; font-weight: 700; }
    .badge {
      font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; display: inline-block;
    }
    .b-in { background: rgba(20,241,149,0.16); color: var(--green); border: 1px solid rgba(20,241,149,0.35); }
    .b-acc { background: rgba(153,69,255,0.18); color: #c490ff; border: 1px solid rgba(153,69,255,0.4); }
    .b-neu { background: rgba(143,163,196,0.14); color: var(--muted); border: 1px solid rgba(143,163,196,0.3); }
    .b-out { background: rgba(239,68,68,0.16); color: #f87171; border: 1px solid rgba(239,68,68,0.35); }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th {
      text-align: left; color: var(--muted); font-weight: 600; font-size: 11px;
      text-transform: uppercase; padding: 8px 6px; border-bottom: 1px solid var(--border);
    }
    td { padding: 11px 6px; border-bottom: 1px solid rgba(30,45,74,0.6); }
    tr.clickable { cursor: pointer; transition: background 0.12s; }
    tr.clickable:hover, tr.clickable.active { background: rgba(20,241,149,0.08); }
    .pos { color: var(--green); font-weight: 600; }
    .neg { color: #f87171; font-weight: 600; }
    .bar-wrap { width: 70px; height: 7px; background: #17233b; border-radius: 99px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 6px; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, var(--purple), var(--green)); }
    .chart-box {
      background: #080d18; border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-bottom: 14px;
    }
    pre.brief {
      background: #080d18; border: 1px solid var(--border); border-radius: 10px;
      padding: 14px; font-size: 12px; line-height: 1.55; color: #cbd8ee;
      white-space: pre-wrap; max-height: 440px; overflow-y: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .filter-pill {
      font-size: 11px; background: rgba(153,69,255,0.2); color: #d8b4fe; border: 1px solid rgba(153,69,255,0.45);
      padding: 4px 10px; border-radius: 999px; cursor: pointer;
    }
    .toast {
      position: fixed; bottom: 20px; right: 20px; background: var(--green); color: #04100b;
      padding: 10px 16px; border-radius: 8px; font-weight: 700; font-size: 13px;
      opacity: 0; pointer-events: none; transition: opacity 0.2s;
    }
    .toast.show { opacity: 1; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">
        <div class="logo">SR</div>
        <div>
          <h1>SolRotate <span style="font-size:12px;color:var(--green);font-weight:700;margin-left:6px;">v1.2 · ANALYTICS & MEDIA</span></h1>
          <div class="sub">Solana Long-Tail Sector Rotation, Visual Capital Flow & Publishable Research Briefs · CoinGecko Analyst API</div>
        </div>
      </div>
      <div class="actions">
        <button onclick="loadData(true)">↻ Refresh</button>
        <a class="btn" href="/api/rotation.csv" download>⬇ CSV</a>
        <button class="purple" onclick="copyBrief()">📋 Copy Markdown</button>
        <button class="primary" onclick="downloadPngCard()">⬇ Export Media PNG</button>
      </div>
    </header>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Leading Narrative</div>
        <div class="stat-val" id="stat-leader">Loading...</div>
        <div class="stat-sub" id="stat-leader-sub">Calculating rotation score</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">24h Tracked Volume</div>
        <div class="stat-val" id="stat-vol">—</div>
        <div class="stat-sub" id="stat-pools">— active Solana DEX pools</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tracked Pool Liquidity</div>
        <div class="stat-val" id="stat-liq">—</div>
        <div class="stat-sub" id="stat-tier">CoinGecko API</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Last Updated (UTC)</div>
        <div class="stat-val" id="stat-time" style="font-size:18px;padding-top:4px;">—</div>
        <div class="stat-sub">Real-time onchain feed</div>
      </div>
    </div>

    <div class="main-grid">
      <div>
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title">📊 Sector Rotation Visual & Matrix <span style="font-size:11px;color:var(--muted);font-weight:400;">(Click a sector to filter pools)</span></div>
            <span class="badge b-in" id="tier-badge">Analyst Pro</span>
          </div>
          <div class="chart-box" id="svg-chart"></div>
          <div style="overflow-x:auto;">
            <table>
              <thead>
                <tr>
                  <th>Sector</th>
                  <th>Signal</th>
                  <th>Score</th>
                  <th>24h Vol</th>
                  <th>Velocity</th>
                  <th>1h Flow</th>
                  <th>Buy %</th>
                  <th>Leader</th>
                </tr>
              </thead>
              <tbody id="sector-tbody">
                <tr><td colspan="8" style="color:var(--muted);text-align:center;padding:24px;">Fetching live Solana DEX pools from CoinGecko...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <div class="panel-title">🔥 Top Capital Velocity Pools <span id="filter-label" style="font-size:12px;color:var(--green);"></span></div>
            <button id="clear-filter" class="filter-pill" style="display:none;" onclick="setSectorFilter(null)">Show All Sectors ✕</button>
          </div>
          <div style="overflow-x:auto;">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Sector</th>
                  <th>DEX</th>
                  <th>Velocity</th>
                  <th>24h Vol</th>
                  <th>Liquidity</th>
                  <th>1h</th>
                </tr>
              </thead>
              <tbody id="movers-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <div>
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title">📰 Publishable Research Brief</div>
            <span style="font-size:12px;color:var(--muted);">X / Substack / Media</span>
          </div>
          <pre class="brief" id="brief-box">Generating live research brief...</pre>
        </div>
      </div>
    </div>
  </div>

  <canvas id="exportCanvas" width="1200" height="675" style="display:none;"></canvas>
  <div class="toast" id="toast">Copied!</div>

  <script>
    let currentData = null;
    let activeSector = null;

    function fmtUsd(n) {
      if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
      if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
      if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
      return '$' + Math.round(n);
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2200);
    }

    function signalClass(sig) {
      if (sig === 'ROTATING IN') return 'b-in';
      if (sig === 'ACCUMULATING') return 'b-acc';
      if (sig === 'ROTATING OUT') return 'b-out';
      return 'b-neu';
    }

    function renderSvgChart(sectors) {
      const w = 680, rowH = 34, h = sectors.length * rowH + 14;
      const bars = sectors.map((s, i) => {
        const y = i * rowH + 8;
        const barW = Math.max(20, Math.round((s.rotationScore / 100) * 340));
        const fill = s.rotationSignal === 'ROTATING IN' ? '#14f195' : s.rotationSignal === 'ACCUMULATING' ? '#9945ff' : '#64748b';
        return \`
          <g transform="translate(0,\${y})">
            <text x="4" y="17" fill="#e6edf7" font-size="12" font-weight="700">\${s.sector}</text>
            <rect x="135" y="5" width="340" height="16" rx="8" fill="#17233b"></rect>
            <rect x="135" y="5" width="\${barW}" height="16" rx="8" fill="\${fill}"></rect>
            <text x="488" y="17" fill="#14f195" font-size="12" font-weight="700">\${s.rotationScore}/100</text>
            <text x="555" y="17" fill="#8fa3c4" font-size="11">\${fmtUsd(s.totalVolume24h)} vol</text>
          </g>
        \`;
      }).join('');
      document.getElementById('svg-chart').innerHTML = \`<svg viewBox="0 0 \${w} \${h}" width="100%" height="\${h}">\${bars}</svg>\`;
    }

    function setSectorFilter(sector) {
      activeSector = activeSector === sector ? null : sector;
      renderTables();
    }

    function renderTables() {
      if (!currentData) return;
      document.getElementById('sector-tbody').innerHTML = currentData.sectors.map(s => \`
        <tr class="clickable \${activeSector === s.sector ? 'active' : ''}" onclick="setSectorFilter('\${s.sector}')">
          <td><strong>\${s.sector}</strong><div style="font-size:11px;color:var(--muted);">\${s.poolCount} pools</div></td>
          <td><span class="badge \${signalClass(s.rotationSignal)}">\${s.rotationSignal}</span></td>
          <td><div class="bar-wrap"><div class="bar-fill" style="width:\${s.rotationScore}%"></div></div><strong>\${s.rotationScore}</strong></td>
          <td>\${fmtUsd(s.totalVolume24h)}</td>
          <td><strong>\${s.avgVelocity}x</strong></td>
          <td class="\${s.weightedChange1h >= 0 ? 'pos' : 'neg'}">\${s.weightedChange1h >= 0 ? '+' : ''}\${s.weightedChange1h}%</td>
          <td>\${s.buyPressurePct}%</td>
          <td><strong>\${s.topLeader}</strong> <span class="\${s.topLeaderChange24h >= 0 ? 'pos' : 'neg'}" style="font-size:11px;">(\${s.topLeaderChange24h >= 0 ? '+' : ''}\${s.topLeaderChange24h}%)</span></td>
        </tr>
      \`).join('');

      const list = activeSector
        ? currentData.topMovers.filter(m => m.sector === activeSector)
        : currentData.topMovers;

      document.getElementById('filter-label').textContent = activeSector ? '· ' + activeSector : '';
      document.getElementById('clear-filter').style.display = activeSector ? 'inline-block' : 'none';

      document.getElementById('movers-tbody').innerHTML = list.slice(0, 10).map(m => \`
        <tr>
          <td><strong>\${m.tokenSymbol}</strong></td>
          <td style="color:var(--muted);">\${m.sector}</td>
          <td style="color:var(--muted);">\${m.dex}</td>
          <td><strong style="color:var(--green);">\${m.velocity}x</strong></td>
          <td>\${fmtUsd(m.volume24h)}</td>
          <td>\${fmtUsd(m.liquidityUsd)}</td>
          <td class="\${m.change1h >= 0 ? 'pos' : 'neg'}">\${m.change1h >= 0 ? '+' : ''}\${m.change1h.toFixed(1)}%</td>
        </tr>
      \`).join('');
    }

    async function loadData(force = false) {
      try {
        const res = await fetch('/api/rotation' + (force ? '?force=1' : ''));
        const data = await res.json();
        currentData = data;

        document.getElementById('stat-leader').textContent = data.dominantSector;
        const topSec = data.sectors[0];
        document.getElementById('stat-leader-sub').textContent = topSec
          ? 'Score ' + topSec.rotationScore + '/100 · ' + topSec.rotationSignal
          : 'Live';
        document.getElementById('stat-vol').textContent = fmtUsd(data.totalVolume24h);
        document.getElementById('stat-pools').textContent = data.totalPoolsAnalyzed + ' active Solana DEX pools';
        document.getElementById('stat-liq').textContent = fmtUsd(data.totalLiquidityUsd);
        document.getElementById('stat-tier').textContent = 'Tier: ' + data.coingeckoTier;
        document.getElementById('tier-badge').textContent = data.coingeckoTier === 'analyst-pro' ? 'CoinGecko Analyst Pro' : 'Public Feed';
        document.getElementById('stat-time').textContent = data.updatedAt.slice(11, 19) + ' UTC';

        renderSvgChart(data.sectors);
        renderTables();
        document.getElementById('brief-box').textContent = data.markdownBrief;
      } catch (err) {
        document.getElementById('brief-box').textContent = 'Error loading live data: ' + err.message;
      }
    }

    function copyBrief() {
      if (!currentData) return;
      navigator.clipboard.writeText(currentData.markdownBrief);
      showToast('Markdown Research Brief copied!');
    }

    function downloadPngCard() {
      if (!currentData) return;
      const canvas = document.getElementById('exportCanvas');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, 1200, 675);

      const grad = ctx.createLinearGradient(0, 0, 1200, 675);
      grad.addColorStop(0, 'rgba(20, 241, 149, 0.14)');
      grad.addColorStop(1, 'rgba(153, 69, 255, 0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 675);

      ctx.fillStyle = '#14f195';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SOLROTATE v1.2 · SOLANA LONG-TAIL SECTOR ROTATION', 56, 68);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText('Leading Narrative: ' + currentData.dominantSector, 56, 122);

      ctx.fillStyle = '#8fa3c4';
      ctx.font = '20px sans-serif';
      ctx.fillText('24h Tracked Vol: ' + fmtUsd(currentData.totalVolume24h) + '  |  Pools: ' + currentData.totalPoolsAnalyzed + '  |  ' + currentData.updatedAt.slice(0, 16).replace('T', ' ') + ' UTC', 56, 160);

      let y = 235;
      currentData.sectors.forEach((s) => {
        ctx.fillStyle = '#0e1628';
        ctx.fillRect(56, y - 34, 1088, 66);
        ctx.strokeStyle = '#1e2d4a';
        ctx.strokeRect(56, y - 34, 1088, 66);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(s.sector, 80, y + 6);

        ctx.fillStyle = s.rotationSignal === 'ROTATING IN' ? '#14f195' : '#c490ff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(s.rotationSignal + ' (' + s.rotationScore + '/100)', 330, y + 6);

        ctx.fillStyle = '#e6edf7';
        ctx.font = '20px sans-serif';
        ctx.fillText('Vol: ' + fmtUsd(s.totalVolume24h), 620, y + 6);
        ctx.fillText('Vel: ' + s.avgVelocity + 'x', 820, y + 6);
        ctx.fillText('Leader: ' + s.topLeader, 960, y + 6);

        y += 82;
      });

      ctx.fillStyle = '#8fa3c4';
      ctx.font = '16px sans-serif';
      ctx.fillText('Powered by CoinGecko Analyst API · Live at solrotate-web.vercel.app', 56, 642);

      const link = document.createElement('a');
      link.download = 'SolRotate-Sector-Brief.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Media PNG Card downloaded!');
    }

    loadData();
  </script>
</body>
</html>`;
