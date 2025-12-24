import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MoreVertical, MapPin, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useParams, useNavigate } from 'react-router-dom';
import { getTripWithData, TripWithData, Expense, getExpensesByTrip, createExpense } from '@/lib/db';
import { format, parseISO } from 'date-fns';
import { CategoryBadge } from '@/components/CategoryBadge';
import { MemberAvatar } from '@/components/FamilyAvatar';
import { QuickActions, useTripQuickActions } from '@/components/QuickActions';
import { QuickExpenseSheet } from '@/components/QuickExpenseSheet';
import { EventSheet } from '@/components/EventSheet';
import { MemberSheet } from '@/components/MemberSheet';
import { InsightsSheet } from '@/components/InsightsSheet';
import { exportTripPDF } from '@/lib/pdf-export';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

export default function TripDetail() {
  const { tripId } = useParams<{ tripId: string }>();
  const navigate = useNavigate();
  const { currency } = useCurrency();
  
  const [data, setData] = useState<TripWithData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showExpenseSheet, setShowExpenseSheet] = useState(false);
  const [showEventSheet, setShowEventSheet] = useState(false);
  const [showMemberSheet, setShowMemberSheet] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const loadData = useCallback(async () => {
    if (!tripId) return;
    try {
      const tripData = await getTripWithData(tripId);
      setData(tripData);
    } catch (error) {
      console.error('Failed to load trip:', error);
    } finally {
      setIsLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDuplicate = async () => {
    if (!data || data.expenses.length === 0) return;
    const lastExpense = data.expenses[data.expenses.length - 1];
    await createExpense({
      ...lastExpense,
      date: format(new Date(), 'yyyy-MM-dd'),
      time: format(new Date(), 'HH:mm'),
    });
    loadData();
  };

  const handleExportPDF = async () => {
    if (!data) return;
    await exportTripPDF(data, currency);
  };

  const quickActions = useTripQuickActions({
    onAddExpense: () => setShowExpenseSheet(true),
    onAddEvent: () => setShowEventSheet(true),
    onAddMember: () => setShowMemberSheet(true),
    onDuplicate: handleDuplicate,
    onExportPDF: handleExportPDF,
    onShowInsights: () => setShowInsights(true),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Trip not found</p>
      </div>
    );
  }

  const { trip, families, members, expenses, events } = data;
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const getMember = (id: string) => members.find(m => m.id === id);
  const getFamily = (memberId: string) => {
    const member = getMember(memberId);
    return member ? families.find(f => f.id === member.familyId) : undefined;
  };

  const expensesByDate = expenses.reduce((acc, expense) => {
    if (!acc[expense.date]) acc[expense.date] = [];
    acc[expense.date].push(expense);
    return acc;
  }, {} as Record<string, Expense[]>);

  const sortedDates = Object.keys(expensesByDate).sort().reverse();

  return (
    <div className="min-h-screen bg-background safe-top safe-bottom">
      <header className="sticky top-0 z-30 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
            </Button>
            <div className="ml-2">
              <h1 className="text-lg font-bold truncate max-w-[200px]">{trip.name}</h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar size={10} />
                {format(parseISO(trip.startDate), 'MMM d')} - {format(parseISO(trip.endDate), 'MMM d')}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <MoreVertical size={20} />
          </Button>
        </div>
      </header>

      <main className="container px-4 py-6 pb-24">
        {/* Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Spent</p>
              <p className="text-4xl font-bold text-primary">{currency}{totalSpent.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{members.length}</p>
              <p className="text-xs text-muted-foreground">travelers</p>
            </div>
          </div>
          {trip.destinations.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin size={14} />
              <span>{trip.destinations.join(' → ')}</span>
            </div>
          )}
        </motion.div>

        {/* Expenses */}
        {expenses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No expenses yet</p>
            <Button onClick={() => setShowExpenseSheet(true)}>Add First Expense</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDates.map(date => (
              <div key={date}>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  {format(parseISO(date), 'EEEE, MMM d')}
                </h3>
                <div className="space-y-2">
                  {expensesByDate[date].map((expense, index) => {
                    const payer = getMember(expense.paidById);
                    const family = payer ? getFamily(payer.id) : undefined;
                    
                    return (
                      <motion.div
                        key={expense.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-card rounded-xl p-4 shadow-sm flex items-center gap-3"
                      >
                        <CategoryBadge category={expense.category} size="sm" showLabel={false} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{expense.description || expense.category}</p>
                          <p className="text-xs text-muted-foreground">{expense.time}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <MemberAvatar
                            name={payer?.name || '?'}
                            familyColorIndex={family?.colorIndex || 0}
                            size="sm"
                          />
                          <span className="font-bold text-lg">{currency}{expense.amount.toLocaleString()}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <QuickActions actions={quickActions} />

      <QuickExpenseSheet
        isOpen={showExpenseSheet}
        onClose={() => setShowExpenseSheet(false)}
        tripId={tripId!}
        members={members}
        families={families}
        onExpenseAdded={loadData}
      />

      <EventSheet
        isOpen={showEventSheet}
        onClose={() => setShowEventSheet(false)}
        tripId={tripId!}
        onEventAdded={loadData}
      />

      <MemberSheet
        isOpen={showMemberSheet}
        onClose={() => setShowMemberSheet(false)}
        tripId={tripId!}
        families={families}
        onMemberAdded={loadData}
      />

      <InsightsSheet
        isOpen={showInsights}
        onClose={() => setShowInsights(false)}
        expenses={expenses}
        members={members}
        families={families}
      />
    </div>
  );
}
