import React, { useState, useEffect, useMemo } from 'react';
import { calculateFantasy } from './fantasyUtils';

interface Player {
  name: string;
  team: string;
  pos: string;
  dk: number;
  fd: number;
  type: 'BAT' | 'PIT';
}

type SortConfig = { key: 'dk' | 'fd' | 'name' | 'team'; direction: 'asc' | 'desc' };

export default function App() {
  const [playerData, setPlayerData] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday'>('today');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'BAT' | 'PIT'>('ALL');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'dk', direction: 'desc' });

  const syncMLB = async () => {
    setLoading(true);
    try {
      const targetDate = new Date();
      if (dateFilter === 'yesterday') targetDate.setDate(targetDate.getDate() - 1);
      const dateStr = targetDate.toISOString().split('T')[0];

      const schedResp = await fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${dateStr}&endDate=${dateStr}`);
      const schedData = await schedResp.json();
      const games = schedData.dates?.[0]?.games || [];
      
      if (games.length === 0) {
        setPlayerData([]);
        setLoading(false);
        return;
      }

      const allStats = await Promise.all(games.map(async (game: any) => {
        try {
          const res = await fetch(`https://ws.statsapi.mlb.com/api/v1.1/game/${game.gamePk}/feed/live`);
          const data = await res.json();
          const teams = data.liveData.boxscore.teams;
          const gamePlayers: Player[] = [];

          ['away', 'home'].forEach((side) => {
            const teamInfo = teams[side as 'away' | 'home'];
            // FIX: Pull abbreviation with fallback to name
            const teamDisplay = teamInfo.team.abbreviation || teamInfo.team.name || "N/A";
            
            Object.values(teamInfo.players).forEach((p: any) => {
              const bat = p.stats.batting;
              const pit = p.stats.pitching;

              if (bat?.plateAppearances > 0) {
                const { dk, fd } = calculateFantasy(bat, 'bat');
                gamePlayers.push({ name: p.person.fullName, team: teamDisplay, pos: p.position.abbreviation, dk, fd, type: 'BAT' });
              }
              if (pit?.inningsPitched !== "0.0") {
                const { dk, fd } = calculateFantasy(pit, 'pit');
                gamePlayers.push({ name: p.person.fullName, team: teamDisplay, pos: p.position.abbreviation, dk, fd, type: 'PIT' });
              }
            });
          });
          return gamePlayers;
        } catch (e) { return []; }
      }));

      setPlayerData(allStats.flat());
      setLoading(false);
    } catch (e) {
      setLoading(false);
    }
  };

  useEffect(() => { syncMLB(); }, [dateFilter]);

  const processedData = useMemo(() => {
    let filtered = typeFilter === 'ALL' ? playerData : playerData.filter(p => p.type === typeFilter);
    return [...filtered].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [playerData, typeFilter, sortConfig]);

  const requestSort = (key: SortConfig['key']) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') direction = 'asc';
    setSortConfig({ key, direction });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>MLB FANTASY LIVE</h1>
        <div style={styles.controls}>
          <div style={styles.btnGroup}>
            <button style={dateFilter === 'yesterday' ? styles.activeBtn : styles.btn} onClick={() => setDateFilter('yesterday')}>YESTERDAY</button>
            <button style={dateFilter === 'today' ? styles.activeBtn : styles.btn} onClick={() => setDateFilter('today')}>TODAY</button>
          </div>
          <div style={styles.btnGroup}>
            <button style={typeFilter === 'ALL' ? styles.activeBtn : styles.btn} onClick={() => setTypeFilter('ALL')}>ALL</button>
            <button style={typeFilter === 'BAT' ? styles.activeBtn : styles.btn} onClick={() => setTypeFilter('BAT')}>HITTERS</button>
            <button style={typeFilter === 'PIT' ? styles.activeBtn : styles.btn} onClick={() => setTypeFilter('PIT')}>PITCHERS</button>
          </div>
        </div>
      </header>

      {loading ? <div style={styles.loading}>REFRESHING DATA...</div> : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.headerRow}>
              <th onClick={() => requestSort('name')} style={styles.th}>PLAYER {sortConfig.key === 'name' ? '↕' : ''}</th>
              <th onClick={() => requestSort('team')} style={styles.th}>TEAM {sortConfig.key === 'team' ? '↕' : ''}</th>
              <th style={styles.th}>POS</th>
              <th onClick={() => requestSort('dk')} style={styles.th}>DK PTS {sortConfig.key === 'dk' ? '↕' : ''}</th>
              <th onClick={() => requestSort('fd')} style={styles.th}>FD PTS {sortConfig.key === 'fd' ? '↕' : ''}</th>
            </tr>
          </thead>
          <tbody>
            {processedData.map((p, i) => (
              <tr key={i} style={styles.row}>
                <td style={styles.td}>{p.name} <small style={p.type === 'PIT' ? styles.pitTag : styles.batTag}>{p.type}</small></td>
                <td style={styles.td}>{p.team}</td>
                <td style={styles.td}>{p.pos}</td>
                <td style={{...styles.td, ...styles.dkValue}}>{p.dk.toFixed(2)}</td>
                <td style={{...styles.td, ...styles.fdValue}}>{p.fd.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: { background: '#050505', color: '#fff', minHeight: '100vh', padding: '20px', fontFamily: 'system-ui' },
  header: { textAlign: 'center', marginBottom: '30px' },
  title: { fontWeight: 900, letterSpacing: '-1px', fontSize: '2.5rem', margin: '0 0 20px 0' },
  controls: { display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' },
  btnGroup: { background: '#111', padding: '4px', borderRadius: '8px', display: 'flex', gap: '4px' },
  btn: { background: 'transparent', color: '#666', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' },
  activeBtn: { background: '#333', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' },
  loading: { textAlign: 'center', padding: '50px', color: '#00d4ff', fontWeight: 'bold' },
  table: { width: '100%', maxWidth: '1100px', margin: '0 auto', borderCollapse: 'collapse', textAlign: 'center' }, // Centered the whole table
  headerRow: { background: '#111', cursor: 'pointer' },
  th: { padding: '15px', color: '#888', fontSize: '0.8rem', borderBottom: '2px solid #222', textAlign: 'center' }, // Centered headers
  row: { borderBottom: '1px solid #1a1a1a', transition: 'background 0.2s' },
  td: { padding: '15px', fontSize: '0.95rem', textAlign: 'center' }, // Centered data cells
  dkValue: { color: '#00d4ff', fontWeight: 'bold', fontFamily: 'monospace' },
  fdValue: { color: '#00ff9f', fontWeight: 'bold', fontFamily: 'monospace' },
  batTag: { color: '#ff4e00', marginLeft: '5px', fontSize: '0.6rem', border: '1px solid #ff4e00', padding: '1px 4px', borderRadius: '3px' },
  pitTag: { color: '#00d4ff', marginLeft: '5px', fontSize: '0.6rem', border: '1px solid #00d4ff', padding: '1px 4px', borderRadius: '3px' }
};