// src/fantasyUtils.ts

export const calculateFantasy = (stats: any, mode: 'bat' | 'pit') => {
  let dk = 0, fd = 0;

  if (mode === 'bat') {
    // Math based on your Python logic
    const s = (stats.hits || 0) - (stats.doubles || 0) - (stats.triples || 0) - (stats.homeRuns || 0);
    const d = stats.doubles || 0;
    const t = stats.triples || 0;
    const hr = stats.homeRuns || 0;
    
    // DK Scoring: 1B=3, 2B=5, 3B=8, HR=10, RBI=2, R=2, BB=2, HBP=2, SB=5
    dk = (s * 3) + (d * 5) + (t * 8) + (hr * 10) + 
         ((stats.rbi || 0) * 2) + ((stats.runs || 0) * 2) + 
         ((stats.baseOnBalls || 0) * 2) + ((stats.hitByPitch || 0) * 2) + 
         ((stats.stolenBases || 0) * 5);

    // FD Scoring: 1B=3, 2B=6, 3B=9, HR=12, RBI=3.5, R=3.2, BB=3, HBP=3, SB=6
    fd = (s * 3) + (d * 6) + (t * 9) + (hr * 12) + 
         ((stats.rbi || 0) * 3.5) + ((stats.runs || 0) * 3.2) + 
         ((stats.baseOnBalls || 0) * 3) + ((stats.hitByPitch || 0) * 3) + 
         ((stats.stolenBases || 0) * 6);

  } else {
    const ip = parseFloat(stats.inningsPitched || "0.0");
    
    // DK: IP=2.25, K=2, W=4, ER=-2, H=-0.6, BB=-0.6
    dk = (ip * 2.25) + ((stats.strikeOuts || 0) * 2) + 
         ((stats.wins || 0) * 4) - ((stats.earnedRuns || 0) * 2) - 
         ((stats.hits || 0) * 0.6) - ((stats.baseOnBalls || 0) * 0.6);

    // FD: IP=3, K=3, W=6, ER=-3
    fd = (ip * 3) + ((stats.strikeOuts || 0) * 3) + 
         ((stats.wins || 0) * 6) - ((stats.earnedRuns || 0) * 3);
  }

  return { 
    dk: Math.round(dk * 100) / 100, 
    fd: Math.round(fd * 100) / 100 
  };
};