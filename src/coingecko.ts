const PRO_BASE = "https://pro-api.coingecko.com/api/v3";
const PUBLIC_BASE = "https://api.geckoterminal.com/api/v2";

export type SectorName =
  | "AI & Agents"
  | "Meme & Culture"
  | "DeFi & DEX"
  | "DePIN & Infra"
  | "LST & Core";

export interface PoolSnapshot {
  poolAddress: string;
  tokenSymbol: string;
  tokenName: string;
  tokenMint: string;
  dex: string;
  sector: SectorName;
  priceUsd: number;
  change1h: number;
  change24h: number;
  volume24h: number;
  liquidityUsd: number;
  velocity: number; // volume24h / liquidityUsd
  buys1h: number;
  sells1h: number;
  buyPressurePct: number;
}

export interface SectorRotationRow {
  sector: SectorName;
  poolCount: number;
  totalVolume24h: number;
  totalLiquidityUsd: number;
  avgVelocity: number;
  weightedChange1h: number;
  weightedChange24h: number;
  buyPressurePct: number;
  rotationSignal: "ROTATING IN" | "ACCUMULATING" | "NEUTRAL" | "ROTATING OUT";
  rotationScore: number; // 0-100
  topLeader: string;
  topLeaderChange24h: number;
}

export interface RotationResponse {
  updatedAt: string;
  coingeckoTier: "analyst-pro" | "public-fallback";
  totalPoolsAnalyzed: number;
  totalVolume24h: number;
  totalLiquidityUsd: number;
  dominantSector: SectorName;
  sectors: SectorRotationRow[];
  topMovers: PoolSnapshot[];
  markdownBrief: string;
}

function getApiKey(): string | undefined {
  return process.env.COINGECKO_API_KEY || process.env.CG_API_KEY;
}

async function cgFetch(path: string): Promise<any> {
  const apiKey = getApiKey();
  if (apiKey) {
    const res = await fetch(`${PRO_BASE}${path}`, {
      headers: {
        "x-cg-pro-api-key": apiKey,
        Accept: "application/json",
      },
    });
    if (res.ok) return { data: await res.json(), tier: "analyst-pro" as const };
  }

  // Fallback to public GeckoTerminal endpoint
  const gtPath = path.replace(/^\/onchain/, "");
  const res = await fetch(`${PUBLIC_BASE}${gtPath}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`CoinGecko fetch failed (${res.status}) for ${path}`);
  }
  return { data: await res.json(), tier: "public-fallback" as const };
}

function classifySector(symbol: string, name: string): SectorName {
  const text = `${symbol} ${name}`.toLowerCase();

  if (
    /\b(ai|ai16z|goat|fart|zerebro|griffain|arc|swarms|act|virtual|agent|gpt|llm|neural|bot|sentient|eliza|pippin|alch)\b/.test(
      text
    )
  ) {
    return "AI & Agents";
  }
  if (
    /\b(jup|ray|orca|drift|kamino|kmno|mnde|meteora|jto|jito|pyth|parcl|marginfi|solend|saros|step|samo|defi|swap|perp|yield)\b/.test(
      text
    )
  ) {
    return "DeFi & DEX";
  }
  if (
    /\b(hnt|helium|rndr|render|io|grass|nos|nosana|hivemapper|honey|mobile|iot|shdw|shadow|depin|gpu|compute|node|mesh)\b/.test(
      text
    )
  ) {
    return "DePIN & Infra";
  }
  if (
    /\b(msol|jitosol|bsol|inf|usdc|usdt|usds|pyusd|wsol|sol|wbtc|cbbtc|eth|weth|stsol|lst)\b/.test(
      text
    )
  ) {
    return "LST & Core";
  }
  return "Meme & Culture";
}

function parseNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

let cachedResult: { ts: number; payload: RotationResponse } | null = null;
const CACHE_TTL_MS = 45_000;

export async function getSectorRotation(force = false): Promise<RotationResponse> {
  if (!force && cachedResult && Date.now() - cachedResult.ts < CACHE_TTL_MS) {
    return cachedResult.payload;
  }

  const [trendingRes, topRes] = await Promise.all([
    cgFetch("/onchain/networks/solana/trending_pools?page=1"),
    cgFetch("/onchain/networks/solana/pools?page=1&sort=h24_volume_usd_desc"),
  ]);

  const tier =
    trendingRes.tier === "analyst-pro" || topRes.tier === "analyst-pro"
      ? "analyst-pro"
      : "public-fallback";

  const rawPools: any[] = [
    ...(trendingRes.data?.data ?? []),
    ...(topRes.data?.data ?? []),
  ];

  const seen = new Set<string>();
  const pools: PoolSnapshot[] = [];

  for (const item of rawPools) {
    const attr = item?.attributes;
    if (!attr?.address) continue;
    const poolAddress = String(attr.address);
    if (seen.has(poolAddress)) continue;
    seen.add(poolAddress);

    const rawName = String(attr.name || "UNKNOWN / SOL");
    const tokenSymbol = rawName.split("/")[0]?.trim() || "TOKEN";
    const priceUsd = parseNum(attr.base_token_price_usd);
    const liquidityUsd = parseNum(attr.reserve_in_usd);
    const volume24h = parseNum(attr.volume_usd?.h24);
    const change1h = parseNum(attr.price_change_percentage?.h1);
    const change24h = parseNum(attr.price_change_percentage?.h24);

    // Filter out dead/dust pools
    if (liquidityUsd < 10_000 || volume24h < 5_000 || priceUsd <= 0) continue;

    const buys1h = parseNum(attr.transactions?.h1?.buys);
    const sells1h = parseNum(attr.transactions?.h1?.sells);
    const totalTx1h = buys1h + sells1h;
    const buyPressurePct = totalTx1h > 0 ? (buys1h / totalTx1h) * 100 : 50;

    const baseTokenId: string = item?.relationships?.base_token?.data?.id || "";
    const tokenMint = baseTokenId.replace(/^solana_/, "") || poolAddress;
    const dexId: string = item?.relationships?.dex?.data?.id || "solana-dex";
    const sector = classifySector(tokenSymbol, rawName);

    pools.push({
      poolAddress,
      tokenSymbol,
      tokenName: rawName,
      tokenMint,
      dex: dexId,
      sector,
      priceUsd,
      change1h,
      change24h,
      volume24h,
      liquidityUsd,
      velocity: Number((volume24h / Math.max(liquidityUsd, 1)).toFixed(2)),
      buys1h,
      sells1h,
      buyPressurePct: Number(buyPressurePct.toFixed(1)),
    });
  }

  const sectorOrder: SectorName[] = [
    "AI & Agents",
    "Meme & Culture",
    "DeFi & DEX",
    "DePIN & Infra",
    "LST & Core",
  ];

  const sectors: SectorRotationRow[] = sectorOrder
    .map((sector) => {
      const list = pools.filter((p) => p.sector === sector);
      if (list.length === 0) {
        return {
          sector,
          poolCount: 0,
          totalVolume24h: 0,
          totalLiquidityUsd: 0,
          avgVelocity: 0,
          weightedChange1h: 0,
          weightedChange24h: 0,
          buyPressurePct: 50,
          rotationSignal: "NEUTRAL" as const,
          rotationScore: 50,
          topLeader: "—",
          topLeaderChange24h: 0,
        };
      }

      const totalVolume24h = list.reduce((s, p) => s + p.volume24h, 0);
      const totalLiquidityUsd = list.reduce((s, p) => s + p.liquidityUsd, 0);
      const avgVelocity = totalVolume24h / Math.max(totalLiquidityUsd, 1);

      const weightedChange1h =
        list.reduce((s, p) => s + p.change1h * p.volume24h, 0) /
        Math.max(totalVolume24h, 1);
      const weightedChange24h =
        list.reduce((s, p) => s + p.change24h * p.volume24h, 0) /
        Math.max(totalVolume24h, 1);

      const totalBuys = list.reduce((s, p) => s + p.buys1h, 0);
      const totalSells = list.reduce((s, p) => s + p.sells1h, 0);
      const buyPressurePct =
        totalBuys + totalSells > 0
          ? (totalBuys / (totalBuys + totalSells)) * 100
          : 50;

      // Rotation score (0-100): combines velocity, 1h/24h momentum, and buy pressure
      const rawScore =
        50 +
        Math.max(-20, Math.min(20, weightedChange1h * 2.5)) +
        Math.max(-15, Math.min(15, weightedChange24h * 0.5)) +
        Math.max(-10, Math.min(15, (buyPressurePct - 50) * 0.8)) +
        Math.min(10, avgVelocity * 2);
      const rotationScore = Math.round(Math.max(5, Math.min(99, rawScore)));

      let rotationSignal: SectorRotationRow["rotationSignal"] = "NEUTRAL";
      if (rotationScore >= 68) rotationSignal = "ROTATING IN";
      else if (rotationScore >= 56) rotationSignal = "ACCUMULATING";
      else if (rotationScore <= 42) rotationSignal = "ROTATING OUT";

      const leader = [...list].sort((a, b) => b.volume24h - a.volume24h)[0];

      return {
        sector,
        poolCount: list.length,
        totalVolume24h: Math.round(totalVolume24h),
        totalLiquidityUsd: Math.round(totalLiquidityUsd),
        avgVelocity: Number(avgVelocity.toFixed(2)),
        weightedChange1h: Number(weightedChange1h.toFixed(2)),
        weightedChange24h: Number(weightedChange24h.toFixed(2)),
        buyPressurePct: Number(buyPressurePct.toFixed(1)),
        rotationSignal,
        rotationScore,
        topLeader: leader.tokenSymbol,
        topLeaderChange24h: Number(leader.change24h.toFixed(1)),
      };
    })
    .filter((s) => s.poolCount > 0)
    .sort((a, b) => b.rotationScore - a.rotationScore);

  const totalVolume24h = Math.round(pools.reduce((s, p) => s + p.volume24h, 0));
  const totalLiquidityUsd = Math.round(
    pools.reduce((s, p) => s + p.liquidityUsd, 0)
  );
  const dominantSector: SectorName = sectors[0]?.sector ?? "Meme & Culture";

  const topMovers = [...pools]
    .sort((a, b) => b.velocity - a.velocity)
    .slice(0, 12);

  const updatedAt = new Date().toISOString();
  const fmtUsd = (n: number) =>
    n >= 1e9
      ? `$${(n / 1e9).toFixed(2)}B`
      : n >= 1e6
      ? `$${(n / 1e6).toFixed(2)}M`
      : `$${(n / 1e3).toFixed(1)}K`;

  const markdownBrief = [
    `# Solana Long-Tail Sector Rotation Brief`,
    `_Generated live via SolRotate × CoinGecko Analyst API (${updatedAt.slice(0, 16).replace("T", " ")} UTC)_`,
    ``,
    `## Market Snapshot`,
    `- **Pools Analyzed:** ${pools.length} active Solana DEX pools`,
    `- **24h Tracked Volume:** ${fmtUsd(totalVolume24h)} | **Liquidity:** ${fmtUsd(totalLiquidityUsd)}`,
    `- **Leading Narrative:** **${dominantSector}** (Score: ${sectors[0]?.rotationScore ?? 50}/100, Signal: ${sectors[0]?.rotationSignal ?? "NEUTRAL"})`,
    ``,
    `## Sector Rotation Matrix`,
    `| Sector | Signal | Score | 24h Vol | Velocity | 1h Flow | Buy Pressure | Leader |`,
    `| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |`,
    ...sectors.map(
      (s) =>
        `| ${s.sector} | ${s.rotationSignal} | ${s.rotationScore} | ${fmtUsd(s.totalVolume24h)} | ${s.avgVelocity}x | ${s.weightedChange1h >= 0 ? "+" : ""}${s.weightedChange1h}% | ${s.buyPressurePct}% | ${s.topLeader} (${s.topLeaderChange24h >= 0 ? "+" : ""}${s.topLeaderChange24h}%) |`
    ),
    ``,
    `## Top Capital Velocity Pools`,
    ...topMovers
      .slice(0, 5)
      .map(
        (m, i) =>
          `${i + 1}. **${m.tokenSymbol}** (${m.sector} · ${m.dex}) — ${m.velocity}x Vol/Liq, 24h Vol ${fmtUsd(m.volume24h)}, 1h ${m.change1h >= 0 ? "+" : ""}${m.change1h.toFixed(1)}%`
      ),
  ].join("\n");

  const payload: RotationResponse = {
    updatedAt,
    coingeckoTier: tier,
    totalPoolsAnalyzed: pools.length,
    totalVolume24h,
    totalLiquidityUsd,
    dominantSector,
    sectors,
    topMovers,
    markdownBrief,
  };

  cachedResult = { ts: Date.now(), payload };
  return payload;
}
