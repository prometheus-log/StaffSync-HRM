import { useContext } from 'react';
import { ThemeContext } from './ThemeContextBase.js';

export function useTheme() {
  return useContext(ThemeContext);
}
