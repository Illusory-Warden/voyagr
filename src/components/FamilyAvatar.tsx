import { cn } from '@/lib/utils';

const familyColors = [
  'bg-family-1',
  'bg-family-2',
  'bg-family-3',
  'bg-family-4',
  'bg-family-5',
  'bg-family-6',
  'bg-family-7',
  'bg-family-8',
];

const familyBorderColors = [
  'border-family-1',
  'border-family-2',
  'border-family-3',
  'border-family-4',
  'border-family-5',
  'border-family-6',
  'border-family-7',
  'border-family-8',
];

interface FamilyAvatarProps {
  name: string;
  colorIndex: number;
  size?: 'sm' | 'md' | 'lg';
}

export function FamilyAvatar({ name, colorIndex, size = 'md' }: FamilyAvatarProps) {
  const sizeClasses = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-12 w-12 text-lg',
  };
  
  const initial = name.charAt(0).toUpperCase();
  const colorClass = familyColors[colorIndex % familyColors.length];
  
  return (
    <div className={cn(
      'rounded-full flex items-center justify-center font-bold text-accent-foreground',
      colorClass,
      sizeClasses[size]
    )}>
      {initial}
    </div>
  );
}

interface MemberAvatarProps {
  name: string;
  familyColorIndex: number;
  size?: 'sm' | 'md' | 'lg';
}

export function MemberAvatar({ name, familyColorIndex, size = 'md' }: MemberAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
  };
  
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const colorClass = familyColors[familyColorIndex % familyColors.length];
  
  return (
    <div className={cn(
      'rounded-full flex items-center justify-center font-bold text-accent-foreground',
      colorClass,
      sizeClasses[size]
    )}>
      {initials}
    </div>
  );
}

export function getFamilyColorClass(colorIndex: number): string {
  return familyColors[colorIndex % familyColors.length];
}

export function getFamilyBorderColorClass(colorIndex: number): string {
  return familyBorderColors[colorIndex % familyBorderColors.length];
}
