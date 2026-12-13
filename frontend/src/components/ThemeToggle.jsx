import { Moon, Sun } from 'lucide-react';
import Button from './Button';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <Button
      variant="ghost"
      className={`justify-start ${compact ? 'w-11 px-0' : 'w-full'}`}
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
    >
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
      {!compact && <span>{theme === 'dark' ? 'Light appearance' : 'Dark appearance'}</span>}
    </Button>
  );
}
