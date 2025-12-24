import { useState } from 'react';
import { motion } from 'framer-motion';
import { BottomSheet } from './BottomSheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Family, createFamily, createMember } from '@/lib/db';
import { cn } from '@/lib/utils';
import { Plus, X } from 'lucide-react';

const familyColorOptions = [0, 1, 2, 3, 4, 5, 6, 7];

interface MemberSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  families: Family[];
  onMemberAdded: () => void;
}

export function MemberSheet({
  isOpen,
  onClose,
  tripId,
  families,
  onMemberAdded,
}: MemberSheetProps) {
  const [memberName, setMemberName] = useState('');
  const [selectedFamilyId, setSelectedFamilyId] = useState(families[0]?.id || '');
  const [isCreatingFamily, setIsCreatingFamily] = useState(families.length === 0);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [newFamilyColor, setNewFamilyColor] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async () => {
    if (!memberName.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      let familyId = selectedFamilyId;
      
      // Create new family if needed
      if (isCreatingFamily && newFamilyName.trim()) {
        const newFamily = await createFamily({
          name: newFamilyName.trim(),
          colorIndex: newFamilyColor,
          tripId,
        });
        familyId = newFamily.id;
      }
      
      if (!familyId) {
        throw new Error('No family selected');
      }
      
      await createMember({
        name: memberName.trim(),
        familyId,
        tripId,
      });
      
      onMemberAdded();
      handleClose();
    } catch (error) {
      console.error('Failed to create member:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleClose = () => {
    setMemberName('');
    setNewFamilyName('');
    setNewFamilyColor(0);
    setIsCreatingFamily(families.length === 0);
    setSelectedFamilyId(families[0]?.id || '');
    onClose();
  };
  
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
  
  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Add Member">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-5"
      >
        <div>
          <Label>Member Name</Label>
          <Input
            placeholder="e.g., John Smith"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="mt-2"
            autoFocus
          />
        </div>
        
        {/* Family selection */}
        {!isCreatingFamily && families.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Family</Label>
              <button
                type="button"
                onClick={() => setIsCreatingFamily(true)}
                className="text-sm text-primary font-medium flex items-center gap-1"
              >
                <Plus size={14} />
                New Family
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {families.map(family => (
                <button
                  key={family.id}
                  type="button"
                  onClick={() => setSelectedFamilyId(family.id)}
                  className={cn(
                    'px-4 py-2 rounded-full font-medium transition-all flex items-center gap-2',
                    selectedFamilyId === family.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-muted'
                  )}
                >
                  <span className={cn(
                    'w-3 h-3 rounded-full',
                    familyColors[family.colorIndex % familyColors.length]
                  )} />
                  {family.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-4 bg-secondary rounded-xl">
            <div className="flex items-center justify-between">
              <Label>Create New Family</Label>
              {families.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCreatingFamily(false)}
                  className="text-muted-foreground"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            
            <Input
              placeholder="Family name (e.g., Smiths)"
              value={newFamilyName}
              onChange={(e) => setNewFamilyName(e.target.value)}
            />
            
            <div>
              <Label className="mb-2 block">Family Color</Label>
              <div className="flex gap-2">
                {familyColorOptions.map(colorIndex => (
                  <button
                    key={colorIndex}
                    type="button"
                    onClick={() => setNewFamilyColor(colorIndex)}
                    className={cn(
                      'w-8 h-8 rounded-full transition-all',
                      familyColors[colorIndex],
                      newFamilyColor === colorIndex && 'ring-2 ring-offset-2 ring-foreground'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        
        <Button
          className="w-full"
          size="lg"
          onClick={handleSubmit}
          disabled={
            !memberName.trim() ||
            (!selectedFamilyId && !newFamilyName.trim()) ||
            isSubmitting
          }
        >
          {isSubmitting ? 'Saving...' : 'Add Member'}
        </Button>
      </motion.div>
    </BottomSheet>
  );
}
