import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trip, Family, Member, Expense } from '@/lib/db';
import { Card, CardContent } from './ui/card';
import { MapPin, Calendar, Users, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

const tripCoverColors = [
  'from-primary to-primary/70',
  'from-accent to-accent/70',
  'from-success to-success/70',
  'from-family-3 to-family-3/70',
  'from-family-6 to-family-6/70',
  'from-warning to-warning/70',
];

interface TripCardProps {
  trip: Trip;
  families: Family[];
  members: Member[];
  expenses: Expense[];
  index: number;
}

export function TripCard({ trip, families, members, expenses, index }: TripCardProps) {
  const navigate = useNavigate();
  const { currency } = useCurrency();
  
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const colorClass = tripCoverColors[trip.coverColor % tripCoverColors.length];
  
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card
        variant="interactive"
        className="overflow-hidden"
        onClick={() => navigate(`/trip/${trip.id}`)}
      >
        {/* Cover */}
        <div className={cn('h-20 bg-gradient-to-r relative', colorClass)}>
          <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-lg font-bold text-accent-foreground truncate drop-shadow-sm">
              {trip.name}
            </h3>
          </div>
        </div>
        
        <CardContent className="pt-4">
          {/* Route */}
          {trip.destinations.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <MapPin size={14} className="shrink-0" />
              <span className="truncate">
                {trip.destinations.join(' → ')}
              </span>
            </div>
          )}
          
          {/* Stats row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Calendar size={14} />
                <span>{format(parseISO(trip.startDate), 'MMM d')}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users size={14} />
                <span>{members.length}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">
                {currency}{totalSpent.toLocaleString()}
              </span>
              <ChevronRight size={20} className="text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
