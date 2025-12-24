import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Settlement } from '@/lib/settlements';
import { Member, Family } from '@/lib/db';
import { MemberAvatar, getFamilyColorClass } from './FamilyAvatar';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

interface SettlementFlowProps {
  settlements: Settlement[];
  members: Member[];
  families: Family[];
}

export function SettlementFlow({ settlements, members, families }: SettlementFlowProps) {
  const { currency } = useCurrency();
  
  if (settlements.length === 0) {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-success/10 text-success rounded-xl p-6 text-center"
      >
        <div className="text-4xl mb-2">✓</div>
        <p className="font-semibold">All Settled!</p>
        <p className="text-sm opacity-80">No payments needed</p>
      </motion.div>
    );
  }
  
  const getMember = (id: string) => members.find(m => m.id === id);
  const getFamily = (memberId: string) => {
    const member = getMember(memberId);
    return member ? families.find(f => f.id === member.familyId) : undefined;
  };
  
  return (
    <div className="space-y-3">
      {settlements.map((settlement, index) => {
        const fromMember = getMember(settlement.from);
        const toMember = getMember(settlement.to);
        const fromFamily = getFamily(settlement.from);
        const toFamily = getFamily(settlement.to);
        
        return (
          <motion.div
            key={`${settlement.from}-${settlement.to}`}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-3 bg-card rounded-xl p-4 shadow-sm"
          >
            {/* From */}
            <div className="flex items-center gap-2 flex-1">
              <MemberAvatar
                name={fromMember?.name || '?'}
                familyColorIndex={fromFamily?.colorIndex || 0}
                size="md"
              />
              <div className="min-w-0">
                <p className="font-medium truncate">{fromMember?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{fromFamily?.name}</p>
              </div>
            </div>
            
            {/* Arrow with amount */}
            <div className="flex flex-col items-center px-2">
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <ArrowRight className="text-accent" size={24} />
              </motion.div>
              <span className="text-sm font-bold text-accent mt-1">
                {currency}{settlement.amount.toLocaleString()}
              </span>
            </div>
            
            {/* To */}
            <div className="flex items-center gap-2 flex-1 justify-end">
              <div className="min-w-0 text-right">
                <p className="font-medium truncate">{toMember?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{toFamily?.name}</p>
              </div>
              <MemberAvatar
                name={toMember?.name || '?'}
                familyColorIndex={toFamily?.colorIndex || 0}
                size="md"
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
