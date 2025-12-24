import { useState } from 'react';
import { motion } from 'framer-motion';
import { BottomSheet } from './BottomSheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { TripEvent, createEvent } from '@/lib/db';
import { format } from 'date-fns';

interface EventSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  onEventAdded: () => void;
  editEvent?: TripEvent;
}

export function EventSheet({
  isOpen,
  onClose,
  tripId,
  onEventAdded,
  editEvent,
}: EventSheetProps) {
  const [title, setTitle] = useState(editEvent?.title || '');
  const [date, setDate] = useState(editEvent?.date || format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState(editEvent?.time || format(new Date(), 'HH:mm'));
  const [location, setLocation] = useState(editEvent?.location || '');
  const [notes, setNotes] = useState(editEvent?.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async () => {
    if (!title.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      await createEvent({
        tripId,
        title: title.trim(),
        date,
        time,
        location: location.trim() || undefined,
        notes: notes.trim() || undefined,
        linkedExpenseIds: [],
      });
      
      onEventAdded();
      handleClose();
    } catch (error) {
      console.error('Failed to create event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleClose = () => {
    setTitle('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setTime(format(new Date(), 'HH:mm'));
    setLocation('');
    setNotes('');
    onClose();
  };
  
  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Add Event">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-5"
      >
        <div>
          <Label>Event Title</Label>
          <Input
            placeholder="e.g., Flight to Paris"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-2"
            autoFocus
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label>Time</Label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-2"
            />
          </div>
        </div>
        
        <div>
          <Label>Location (optional)</Label>
          <Input
            placeholder="e.g., Charles de Gaulle Airport"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-2"
          />
        </div>
        
        <div>
          <Label>Notes (optional)</Label>
          <Input
            placeholder="Add any additional details..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-2"
          />
        </div>
        
        <Button
          className="w-full"
          size="lg"
          onClick={handleSubmit}
          disabled={!title.trim() || isSubmitting}
        >
          {isSubmitting ? 'Saving...' : 'Save Event'}
        </Button>
      </motion.div>
    </BottomSheet>
  );
}
