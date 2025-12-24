import { motion } from 'framer-motion';
import { Plus, Calendar, Users, Copy, FileText, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface QuickAction {
  id: string;
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'accent';
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export function QuickActions({ actions }: QuickActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="fixed bottom-6 right-4 z-40 safe-bottom">
      {/* Action buttons */}
      <motion.div
        initial={false}
        animate={isOpen ? 'open' : 'closed'}
        className="flex flex-col-reverse items-end gap-3 mb-3"
      >
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.id}
              variants={{
                closed: { 
                  opacity: 0, 
                  y: 20, 
                  scale: 0.8,
                  pointerEvents: 'none' as const
                },
                open: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  pointerEvents: 'auto' as const
                },
              }}
              transition={{ delay: index * 0.05, duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <span className="bg-card text-card-foreground px-3 py-1.5 rounded-lg shadow-md text-sm font-medium">
                {action.label}
              </span>
              <Button
                variant={action.variant === 'accent' ? 'fabAccent' : 'fab'}
                size="fab"
                onClick={() => {
                  action.onClick();
                  setIsOpen(false);
                }}
              >
                <Icon size={20} />
              </Button>
            </motion.div>
          );
        })}
      </motion.div>
      
      {/* Main FAB */}
      <Button
        variant="fab"
        size="fabLg"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'transition-transform duration-300',
          isOpen && 'rotate-45'
        )}
      >
        <Plus size={28} />
      </Button>
    </div>
  );
}

// Pre-configured action sets
export function useTripQuickActions(handlers: {
  onAddExpense: () => void;
  onAddEvent: () => void;
  onAddMember: () => void;
  onDuplicate: () => void;
  onExportPDF: () => void;
  onShowInsights: () => void;
}): QuickAction[] {
  return [
    { id: 'insights', icon: BarChart3, label: 'Insights', onClick: handlers.onShowInsights },
    { id: 'export', icon: FileText, label: 'Export PDF', onClick: handlers.onExportPDF },
    { id: 'duplicate', icon: Copy, label: 'Duplicate Last', onClick: handlers.onDuplicate },
    { id: 'member', icon: Users, label: 'Add Member', onClick: handlers.onAddMember },
    { id: 'event', icon: Calendar, label: 'Add Event', onClick: handlers.onAddEvent },
    { id: 'expense', icon: Plus, label: 'Add Expense', onClick: handlers.onAddExpense, variant: 'accent' },
  ];
}
