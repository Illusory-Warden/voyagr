import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, X, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createTrip } from '@/lib/db';
import { useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';

const coverColors = [0, 1, 2, 3, 4, 5];
const colorClasses = [
  'bg-primary',
  'bg-accent',
  'bg-success',
  'bg-family-3',
  'bg-family-6',
  'bg-warning',
];

export default function NewTrip() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 7), 'yyyy-MM-dd'));
  const [destinations, setDestinations] = useState<string[]>(['']);
  const [coverColor, setCoverColor] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addDestination = () => {
    if (destinations.length < 10) {
      setDestinations([...destinations, '']);
    }
  };

  const updateDestination = (index: number, value: string) => {
    const updated = [...destinations];
    updated[index] = value;
    setDestinations(updated);
  };

  const removeDestination = (index: number) => {
    if (destinations.length > 1) {
      setDestinations(destinations.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setIsSubmitting(true);

    try {
      const trip = await createTrip({
        name: name.trim(),
        startDate,
        endDate,
        destinations: destinations.filter(d => d.trim()),
        coverColor,
      });
      navigate(`/trip/${trip.id}/setup`);
    } catch (error) {
      console.error('Failed to create trip:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background safe-top safe-bottom">
      <header className="sticky top-0 z-30 glass border-b border-border/50">
        <div className="container flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-lg font-bold ml-2">New Trip</h1>
        </div>
      </header>

      <main className="container px-4 py-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div>
            <Label>Trip Name</Label>
            <Input
              placeholder="e.g., Europe Summer 2024"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2"
              variant="large"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-2" />
            </div>
            <div>
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-2" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Destinations</Label>
              {destinations.length < 10 && (
                <button onClick={addDestination} className="text-sm text-primary font-medium flex items-center gap-1">
                  <Plus size={14} /> Add
                </button>
              )}
            </div>
            <div className="space-y-2">
              {destinations.map((dest, index) => (
                <div key={index} className="flex items-center gap-2">
                  <MapPin size={16} className="text-muted-foreground shrink-0" />
                  <Input
                    placeholder={`Destination ${index + 1}`}
                    value={dest}
                    onChange={(e) => updateDestination(index, e.target.value)}
                  />
                  {destinations.length > 1 && (
                    <Button variant="ghost" size="iconSm" onClick={() => removeDestination(index)}>
                      <X size={16} />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-3 block">Cover Color</Label>
            <div className="flex gap-3">
              {coverColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setCoverColor(color)}
                  className={cn(
                    'w-10 h-10 rounded-full transition-all',
                    colorClasses[color],
                    coverColor === color && 'ring-2 ring-offset-2 ring-foreground scale-110'
                  )}
                />
              ))}
            </div>
          </div>

          <Button className="w-full" size="lg" onClick={handleSubmit} disabled={!name.trim() || isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Trip'}
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
