const API_URL = 'https://api.opendota.com/api';
const RANKS = [5, 6, 7, 8];

async function fetchData(path, signal) {
  const response = await fetch(`${API_URL}/${path}`, { signal });
  if (!response.ok) throw new Error(`OpenDota returned HTTP ${response.status}`);
  return response.json();
}

export async function fetchHeroes(signal) {
  const stats = await fetchData('heroStats', signal);
  const contested = ({ pro_pick, pro_ban }) =>
    pro_pick == null || pro_ban == null ? undefined : pro_pick + pro_ban;
  const maxContested = stats.reduce((max, hero) => Math.max(max, contested(hero) ?? 0), 0);

  return stats.map(hero => {
    let wins = 0;
    let picks = 0;
    for (const rank of RANKS) {
      const rankWins = hero[`${rank}_win`];
      const rankPicks = hero[`${rank}_pick`];
      if (rankWins == null || rankPicks == null || rankPicks === 0) continue;
      wins += rankWins;
      picks += rankPicks;
    }

    const proCount = contested(hero);
    const proScore = proCount == null || maxContested === 0
      ? undefined
      : (proCount / maxContested - 0.5) / 3 + 0.6;

    return {
      value: hero.id,
      label: hero.localized_name,
      imageName: hero.name.slice('npc_dota_hero_'.length),
      publicWinRate: picks > 0 ? wins / picks : undefined,
      proScore: proScore == null
        ? undefined
        : proScore > 0.55
          ? 0.55 + (proScore - 0.55) / 5
          : proScore < 0.45
            ? 0.45 + (proScore - 0.45) / 5
            : proScore,
    };
  });
}

export async function fetchMatchups(heroId, signal) {
  const rows = await fetchData(`heroes/${heroId}/matchups`, signal);
  const matchups = new Map();
  for (const { hero_id, games_played, wins } of rows) {
    // OpenDota reports wins for the selected opponent, not the candidate.
    if (games_played >= 10) matchups.set(hero_id, (games_played - wins) / games_played);
  }
  return matchups;
}

export function rankHeroes(heroes, picked, opponents, [counterWeight, proWeight, pubWeight]) {
  const recommendations = [];
  for (const hero of heroes) {
    if (picked.has(hero.value)) continue;
    const reasons = [];
    let total = 0;
    let weight = 0;
    if (counterWeight > 0) {
      let counterTotal = 0;
      for (const opponent of opponents) {
        const value = opponent.matchups.get(hero.value);
        if (value == null) continue;
        counterTotal += value;
        reasons.push({ type: 'counter', name: opponent.hero.label, value });
      }
      if (reasons.length > 0) {
        total += (counterTotal / reasons.length) * counterWeight;
        weight += counterWeight;
      }
    }
    if (proWeight > 0 && hero.proScore != null) {
      reasons.push({ type: 'meta', value: hero.proScore });
      total += hero.proScore * proWeight;
      weight += proWeight;
    }
    if (pubWeight > 0 && hero.publicWinRate != null) {
      reasons.push({ type: 'pub', value: hero.publicWinRate });
      total += hero.publicWinRate * pubWeight;
      weight += pubWeight;
    }
    if (weight > 0) {
      recommendations.push({
        heroId: hero.value,
        name: hero.label,
        imageName: hero.imageName,
        score: total / weight,
        reasons,
      });
    }
  }
  return recommendations.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
