import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#13ecf3',
      contrastText: '#015355'
    },
    secondary: {
      main: '#966fb3',
      contrastText: '#f2f0fc'
    },
    info: {
      main: '#2563eb',
      contrastText: '#d2e2ff'
    },
    success: {
      main: '#18a34a',
      contrastText: '#000a02'
    },
    warning: {
      main: '#d97708',
      contrastText: '#431700'
    },
    error: {
      main: '#ff7265',
      contrastText: '#180403'
    },
    background: {
      default: '#1a368b',
      paper: '#162455'
    },
    text: {
      primary: '#b8e6fe',
      secondary: '#90baff'
    }
  },
  shape: {
    borderRadius: 16
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'var(--app-background)',
          color: 'var(--color-base-content)'
        },
        '*::selection': {
          background: 'var(--color-primary)',
          color: 'var(--color-primary-content)'
        }
      }
    }
  }
});

export default theme;
