import type React from 'react';

// 3. "Cool" Glassmorphism Styles
export const styles: { [key: string]: React.CSSProperties; } = {
  container: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    fontFamily: 'Inter, system-ui, sans-serif',
    color: 'white',
  },
  glassCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(12px)',
    borderRadius: '24px',
    padding: '40px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    textAlign: 'center',
    width: '320px',
  },
  mainInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    margin: '20px 0',
  },
  temp: {
    fontSize: '4rem',
    fontWeight: 'bold',
    margin: '10px 0',
  },
  glow: {
    filter: 'drop-shadow(0 0 15px #ffdf00)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
    marginTop: '30px',
  },
  statBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.05)',
    padding: '10px',
    borderRadius: '12px',
  },
  loading: {
    color: '#00f2fe',
    fontSize: '1.5rem',
    textAlign: 'center',
    marginTop: '20% ',
  }
};
