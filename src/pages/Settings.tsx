import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Moon, Sun, Smartphone, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

const currencies = ['₹', '$', '€', '£', '¥', '₩', 'A$', 'C$'];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  const themes = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'amoled' as const, label: 'AMOLED', icon: Smartphone },
  ];

  return (
    <div className="min-h-screen bg-background safe-top safe-bottom">
      <header className="sticky top-0 z-30 glass border-b border-border/50">
        <div className="container flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-lg font-bold ml-2">Settings</h1>
        </div>
      </header>

      <main className="container px-4 py-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Theme */}
          <div>
            <Label className="mb-4 block text-base">Theme</Label>
            <div className="grid grid-cols-3 gap-3">
              {themes.map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl transition-all',
                      theme === t.id
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-secondary hover:bg-muted'
                    )}
                  >
                    <Icon size={24} />
                    <span className="text-sm font-medium">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Currency */}
          <div>
            <Label className="mb-4 block text-base">Currency</Label>
            <div className="flex flex-wrap gap-2">
              {currencies.map(c => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    'w-12 h-12 rounded-xl font-bold text-lg transition-all flex items-center justify-center',
                    currency === c
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-secondary hover:bg-muted'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* About */}
          <div className="pt-8 border-t border-border">
            <div className="text-center text-muted-foreground">
              <p className="font-semibold text-foreground mb-1">Voyagr</p>
              <p className="text-sm">Offline Family Travel Manager</p>
              <p className="text-xs mt-2">100% offline • No tracking • Your data stays with you</p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
