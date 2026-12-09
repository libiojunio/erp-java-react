import { createTheme, PaletteMode, Theme } from '@mui/material/styles';
import { CustomPaginationActions } from '../components/common/CustomPaginationActions';

export function createAppTheme(mode: PaletteMode = 'light'): Theme {
  const isDark = mode === 'dark';

  let corErro = '#d32f2f';
  if (isDark) {
    corErro = '#ef5350';
  }

  return createTheme({
    palette: {
      mode,
      primary: isDark
        ? {
            main: '#666be0',
            light: '#8b8fed',
            dark: '#313297',
            contrastText: '#ffffff',
          }
        : {
            main: '#313297',
            light: '#313297',
            dark: '#232475',
            contrastText: '#ffffff',
          },
      secondary: isDark
        ? {
            main: '#ba68c8',
            light: '#ce93d8',
            dark: '#8e24aa',
            contrastText: '#ffffff',
          }
        : {
            main: '#9c27b0',
            light: '#ba68c8',
            dark: '#7b1fa2',
            contrastText: '#ffffff',
          },
      error: {
        main: corErro,
        light: '#e57373',
        dark: '#c62828',
        contrastText: '#ffffff',
      },
      background: isDark
        ? {
            default: '#1b1d1e',
            paper: '#141617',
          }
        : {
            default: '#f4f6f8',
            paper: '#ffffff',
          },
      text: isDark
        ? {
            primary: '#e8e6e3',
            secondary: '#a8a39b',
          }
        : {
            primary: '#1f2937',
            secondary: '#6b7280',
          },
      divider: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      h5: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 600,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: isDark
          ? {
              body: {
                backgroundColor: '#1b1d1e',
                color: '#e8e6e3',
              },
              'input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus, textarea:-webkit-autofill, select:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 100px #252a32 inset',
                WebkitTextFillColor: '#e8e6e3',
                caretColor: '#e8e6e3',
                transition: 'background-color 5000s ease-in-out 0s',
              },
            }
          : {},
      },
      MuiAppBar: {
        styleOverrides: {
          colorPrimary: isDark
            ? {
                backgroundColor: '#272879',
                color: '#ffffff',
                backgroundImage: 'none',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              }
            : {},
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 8,
            fontWeight: 500,
          },
          containedPrimary: isDark
            ? {
                backgroundColor: '#313297',
                color: '#ffffff',
                '&:hover': {
                  backgroundColor: '#25267a',
                },
              }
            : {},
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            ...(isDark ? { backgroundImage: 'none' } : {}),
          },
          elevation1: isDark
            ? {
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }
            : {},
          elevation2: isDark
            ? {
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }
            : {},
          elevation3: isDark
            ? {
                border: '1px solid rgba(255, 255, 255, 0.09)',
              }
            : {},
        },
      },
      MuiCard: {
        styleOverrides: {
          root: isDark
            ? {
                backgroundImage: 'none',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }
            : {},
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: isDark
            ? {
                backgroundColor: '#1b1d1e',
                border: '1px solid rgba(255, 255, 255, 0.12)',
              }
            : {},
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: isDark
            ? {
                backgroundColor: '#181a1b',
                border: '1px solid rgba(255, 255, 255, 0.12)',
              }
            : {},
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: isDark
            ? {
                backgroundColor: '#20242a',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '&.Mui-disabled': {
                  backgroundColor: '#181b1e',
                },
              }
            : {},
        },
      },
      MuiAlert: {
        styleOverrides: {
          standardSuccess: isDark
            ? {
                backgroundColor: '#143216',
                color: '#b9e4bc',
                border: '1px solid #2b662f',
                '& .MuiAlert-icon': {
                  color: '#66bb6a',
                },
              }
            : {},
          standardInfo: isDark
            ? {
                backgroundColor: '#132638',
                color: '#b6dcfb',
                border: '1px solid #224b70',
                '& .MuiAlert-icon': {
                  color: '#4fc3f7',
                },
              }
            : {},
          standardWarning: isDark
            ? {
                backgroundColor: '#33250e',
                color: '#ffe0a3',
                border: '1px solid #6b4b18',
                '& .MuiAlert-icon': {
                  color: '#ffa726',
                },
              }
            : {},
          standardError: isDark
            ? {
                backgroundColor: '#361517',
                color: '#f5b7b9',
                border: '1px solid #75282c',
                '& .MuiAlert-icon': {
                  color: '#ef5350',
                },
              }
            : {},
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          asterisk: {
            color: corErro,
            fontWeight: 'bold',
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          asterisk: {
            color: corErro,
            fontWeight: 'bold',
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            '&.Mui-error, &.Mui-error.Mui-disabled': {
              color: corErro,
              fontWeight: 500,
            },
          },
        },
      },
      MuiTablePagination: {
        defaultProps: {
          labelRowsPerPage: 'Registros por página:',
          ActionsComponent: CustomPaginationActions,
          labelDisplayedRows: ({ from, to, count }) =>
            `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`,
        },
        styleOverrides: {
          toolbar: {
            paddingLeft: '16px',
            paddingRight: '16px',
          },
          spacer: {
            flex: '1 1 auto',
            order: 2,
          },
          selectLabel: {
            order: 0,
            margin: 0,
            marginRight: '8px',
          },
          input: {
            order: 1,
            marginRight: '16px',
          },
          displayedRows: {
            order: 3,
            marginRight: '5px',
          },
          actions: {
            order: 4,
          },
        },
      },
    },
  });
}

export const theme = createAppTheme('light');
