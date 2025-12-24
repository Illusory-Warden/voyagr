import { ExpenseCategory } from '@/lib/db';
import { cn } from '@/lib/utils';
import { Utensils, Car, Hotel, Target, ShoppingBag, Package } from 'lucide-react';

interface CategoryBadgeProps {
  category: ExpenseCategory;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const categoryConfig: Record<ExpenseCategory, { icon: React.ElementType; label: string; className: string }> = {
  food: { icon: Utensils, label: 'Food', className: 'bg-category-food text-accent-foreground' },
  transport: { icon: Car, label: 'Transport', className: 'bg-category-transport text-accent-foreground' },
  stay: { icon: Hotel, label: 'Stay', className: 'bg-category-stay text-accent-foreground' },
  activity: { icon: Target, label: 'Activity', className: 'bg-category-activity text-accent-foreground' },
  shopping: { icon: ShoppingBag, label: 'Shopping', className: 'bg-category-shopping text-accent-foreground' },
  other: { icon: Package, label: 'Other', className: 'bg-category-other text-accent-foreground' },
};

export function CategoryBadge({ category, size = 'md', showLabel = true }: CategoryBadgeProps) {
  const config = categoryConfig[category];
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'h-6 px-2 text-xs gap-1',
    md: 'h-8 px-3 text-sm gap-1.5',
    lg: 'h-10 px-4 text-base gap-2',
  };
  
  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 18,
  };
  
  return (
    <span className={cn(
      'inline-flex items-center rounded-full font-medium',
      config.className,
      sizeClasses[size]
    )}>
      <Icon size={iconSizes[size]} />
      {showLabel && config.label}
    </span>
  );
}

interface CategorySelectorProps {
  value: ExpenseCategory;
  onChange: (category: ExpenseCategory) => void;
}

export function CategorySelector({ value, onChange }: CategorySelectorProps) {
  const categories: ExpenseCategory[] = ['food', 'transport', 'stay', 'activity', 'shopping', 'other'];
  
  return (
    <div className="grid grid-cols-3 gap-2">
      {categories.map(category => {
        const config = categoryConfig[category];
        const Icon = config.icon;
        const isSelected = value === category;
        
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className={cn(
              'flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 touch-target',
              isSelected
                ? `${config.className} shadow-md scale-105`
                : 'bg-secondary text-secondary-foreground hover:bg-muted'
            )}
          >
            <Icon size={24} />
            <span className="text-xs font-medium mt-1">{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}
