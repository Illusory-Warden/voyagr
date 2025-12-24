import { useState } from 'react';
import { motion } from 'framer-motion';
import { BottomSheet } from './BottomSheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { CategorySelector } from './CategoryBadge';
import { ExpenseCategory, SplitMode, Member, Family, ExpenseSplit, createExpense, getSettings, updateSettings } from '@/lib/db';
import { MemberAvatar } from './FamilyAvatar';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface QuickExpenseSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  members: Member[];
  families: Family[];
  onExpenseAdded: () => void;
  lastExpense?: {
    paidById: string;
    splitMode: SplitMode;
    splits: ExpenseSplit[];
  };
}

export function QuickExpenseSheet({
  isOpen,
  onClose,
  tripId,
  members,
  families,
  onExpenseAdded,
  lastExpense,
}: QuickExpenseSheetProps) {
  const { currency } = useCurrency();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [description, setDescription] = useState('');
  const [paidById, setPaidById] = useState(lastExpense?.paidById || members[0]?.id || '');
  const [splitMode, setSplitMode] = useState<SplitMode>(lastExpense?.splitMode || 'equal');
  const [customSplits, setCustomSplits] = useState<Record<string, number>>({});
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const getFamilyForMember = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    return member ? families.find(f => f.id === member.familyId) : undefined;
  };
  
  const handleSubmit = async () => {
    if (!amount || !paidById) return;
    
    setIsSubmitting(true);
    
    try {
      const amountNum = parseFloat(amount);
      let splits: ExpenseSplit[] = [];
      
      if (splitMode === 'equal') {
        const perPerson = amountNum / members.length;
        splits = members.map(m => ({ memberId: m.id, amount: Math.round(perPerson * 100) / 100 }));
      } else if (splitMode === 'custom') {
        splits = Object.entries(customSplits).map(([memberId, amt]) => ({
          memberId,
          amount: amt,
        }));
      } else if (splitMode === 'family') {
        // Split equally among families, then equally within each family
        const familyCount = families.length;
        const perFamily = amountNum / familyCount;
        
        families.forEach(family => {
          const familyMembers = members.filter(m => m.familyId === family.id);
          const perMember = perFamily / familyMembers.length;
          familyMembers.forEach(m => {
            splits.push({ memberId: m.id, amount: Math.round(perMember * 100) / 100 });
          });
        });
      }
      
      await createExpense({
        tripId,
        amount: amountNum,
        category,
        description,
        paidById,
        splitMode,
        splits,
        date: format(new Date(), 'yyyy-MM-dd'),
        time: format(new Date(), 'HH:mm'),
      });
      
      // Save preferences
      await updateSettings({ lastPayerId: paidById, lastSplitMode: splitMode });
      
      onExpenseAdded();
      handleClose();
    } catch (error) {
      console.error('Failed to create expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleClose = () => {
    setAmount('');
    setCategory('food');
    setDescription('');
    setStep(1);
    setCustomSplits({});
    onClose();
  };
  
  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Quick Expense">
      {step === 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Amount input */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-3xl font-bold text-muted-foreground">{currency}</span>
              <Input
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                variant="amount"
                className="w-48"
                autoFocus
              />
            </div>
          </div>
          
          {/* Category selector */}
          <div>
            <Label className="mb-3 block">Category</Label>
            <CategorySelector value={category} onChange={setCategory} />
          </div>
          
          {/* Description */}
          <div>
            <Label>Description (optional)</Label>
            <Input
              placeholder="e.g., Dinner at local restaurant"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2"
            />
          </div>
          
          <Button
            className="w-full"
            size="lg"
            onClick={() => setStep(2)}
            disabled={!amount || parseFloat(amount) <= 0}
          >
            Next: Who Paid?
          </Button>
        </motion.div>
      )}
      
      {step === 2 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Paid by selector */}
          <div>
            <Label className="mb-3 block">Paid By</Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {members.map(member => {
                const family = getFamilyForMember(member.id);
                const isSelected = paidById === member.id;
                
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setPaidById(member.id)}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl transition-all',
                      isSelected
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-secondary hover:bg-muted'
                    )}
                  >
                    <MemberAvatar
                      name={member.name}
                      familyColorIndex={family?.colorIndex || 0}
                      size="sm"
                    />
                    <span className="font-medium text-sm truncate">{member.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Split mode */}
          <div>
            <Label className="mb-3 block">Split</Label>
            <div className="flex gap-2">
              {(['equal', 'family', 'custom'] as SplitMode[]).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSplitMode(mode)}
                  className={cn(
                    'flex-1 py-3 rounded-xl font-medium transition-all capitalize',
                    splitMode === mode
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-muted'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          
          {/* Custom splits UI would go here if splitMode === 'custom' */}
          
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              className="flex-1"
              size="lg"
              onClick={handleSubmit}
              disabled={!paidById || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save Expense'}
            </Button>
          </div>
        </motion.div>
      )}
    </BottomSheet>
  );
}
