import { createTheme } from '@mui/material/styles';

const dashboardTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#38bdf8'
    },
    secondary: {
      main: '#818cf8'
    },
    success: {
      main: '#10b981'
    },
    warning: {
      main: '#f59e0b'
    },
    error: {
      main: '#f43f5e'
    },
    background: {
      default: '#080b12',
      paper: '#0f172a'
    }
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    h4: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 800
    },
    h5: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700
    },
    h6: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700
    }
  },
  shape: {
    borderRadius: 14
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: 'rgba(15, 23, 42, 0.82)'
        }
      }
    }
  }
});

export default dashboardTheme;
