import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Safely check localStorage
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const savedTheme = localStorage.getItem('tukonnect-theme');
        if (savedTheme) {
          return savedTheme;
        }
      }
    } catch (error) {
      console.warn('Could not access localStorage:', error);
    }
    
    // Check system preference safely
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          return 'dark';
        }
      }
    } catch (error) {
      console.warn('Could not access matchMedia:', error);
    }
    
    return 'light';
  });

  useEffect(() => {
    // Apply theme to document safely
    try {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', theme);
      }
      
      // Save to localStorage safely
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('tukonnect-theme', theme);
      }
    } catch (error) {
      console.warn('Could not apply theme:', error);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const setLightTheme = () => {
    setTheme('light');
  };

  const setDarkTheme = () => {
    setTheme('dark');
  };

  // Listen for system theme changes
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const handleChange = (e) => {
          // Only auto-switch if user hasn't manually set a preference
          try {
            if (typeof window !== 'undefined' && window.localStorage) {
              const savedTheme = localStorage.getItem('tukonnect-theme');
              if (!savedTheme) {
                setTheme(e.matches ? 'dark' : 'light');
              }
            }
          } catch (error) {
            console.warn('Could not check localStorage in theme change handler:', error);
          }
        };

        mediaQuery.addEventListener('change', handleChange);
        
        return () => {
          mediaQuery.removeEventListener('change', handleChange);
        };
      }
    } catch (error) {
      console.warn('Could not set up theme change listener:', error);
    }
  }, []);

  const value = {
    theme,
    toggleTheme,
    setLightTheme,
    setDarkTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;