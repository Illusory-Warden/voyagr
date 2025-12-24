import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Settings, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TripCard } from '@/components/TripCard';
import { getTrips, Trip, getFamiliesByTrip, getMembersByTrip, getExpensesByTrip, Family, Member, Expense } from '@/lib/db';
import { useNavigate } from 'react-router-dom';

interface TripData {
  trip: Trip;
  families: Family[];
  members: Member[];
  expenses: Expense[];
}

export default function Index() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState<TripData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const allTrips = await getTrips();
      const tripsWithData = await Promise.all(
        allTrips.map(async (trip) => ({
          trip,
          families: await getFamiliesByTrip(trip.id),
          members: await getMembersByTrip(trip.id),
          expenses: await getExpensesByTrip(trip.id),
        }))
      );
      setTrips(tripsWithData.reverse());
    } catch (error) {
      console.error('Failed to load trips:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background safe-top safe-bottom">
      {/* Header */}
      <header className="sticky top-0 z-30 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <Compass className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold">Voyagr</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigate('/settings')}>
            <Settings size={20} />
          </Button>
        </div>
      </header>

      <main className="container px-4 py-6 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Compass className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Start Your Journey</h2>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              Create your first trip to start tracking expenses and planning adventures with family
            </p>
            <Button size="lg" onClick={() => navigate('/new-trip')}>
              <Plus size={20} />
              Create Trip
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Your Trips</h2>
              <span className="text-sm text-muted-foreground">{trips.length} trips</span>
            </div>
            {trips.map((data, index) => (
              <TripCard
                key={data.trip.id}
                trip={data.trip}
                families={data.families}
                members={data.members}
                expenses={data.expenses}
                index={index}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      {trips.length > 0 && (
        <div className="fixed bottom-6 right-4 z-40 safe-bottom">
          <Button variant="fab" size="fabLg" onClick={() => navigate('/new-trip')}>
            <Plus size={28} />
          </Button>
        </div>
      )}
    </div>
  );
}
