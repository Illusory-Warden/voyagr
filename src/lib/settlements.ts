import { Expense, Member, Family } from './db';

export interface Balance {
  memberId: string;
  balance: number; // positive = owed money, negative = owes money
}

export interface Settlement {
  from: string;
  to: string;
  amount: number;
}

export interface FamilyBalance {
  familyId: string;
  paid: number;
  share: number;
  netBalance: number;
}

// Calculate what each member owes/is owed
export function calculateBalances(
  expenses: Expense[],
  members: Member[]
): Balance[] {
  const balanceMap = new Map<string, number>();
  
  // Initialize all members with 0 balance
  members.forEach(m => balanceMap.set(m.id, 0));
  
  expenses.forEach(expense => {
    // Person who paid gets credit
    const currentPaidBalance = balanceMap.get(expense.paidById) || 0;
    balanceMap.set(expense.paidById, currentPaidBalance + expense.amount);
    
    // Each person in the split owes their share
    expense.splits.forEach(split => {
      const currentSplitBalance = balanceMap.get(split.memberId) || 0;
      balanceMap.set(split.memberId, currentSplitBalance - split.amount);
    });
  });
  
  return Array.from(balanceMap.entries()).map(([memberId, balance]) => ({
    memberId,
    balance: Math.round(balance * 100) / 100,
  }));
}

// Minimize settlements using greedy algorithm
export function minimizeSettlements(balances: Balance[]): Settlement[] {
  const settlements: Settlement[] = [];
  
  // Separate into creditors and debtors
  const creditors = balances
    .filter(b => b.balance > 0.01)
    .map(b => ({ ...b }))
    .sort((a, b) => b.balance - a.balance);
    
  const debtors = balances
    .filter(b => b.balance < -0.01)
    .map(b => ({ memberId: b.memberId, balance: Math.abs(b.balance) }))
    .sort((a, b) => b.balance - a.balance);
  
  let i = 0;
  let j = 0;
  
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    
    const amount = Math.min(creditor.balance, debtor.balance);
    
    if (amount > 0.01) {
      settlements.push({
        from: debtor.memberId,
        to: creditor.memberId,
        amount: Math.round(amount * 100) / 100,
      });
    }
    
    creditor.balance -= amount;
    debtor.balance -= amount;
    
    if (creditor.balance < 0.01) i++;
    if (debtor.balance < 0.01) j++;
  }
  
  return settlements;
}

// Calculate family-level balances
export function calculateFamilyBalances(
  expenses: Expense[],
  members: Member[],
  families: Family[]
): FamilyBalance[] {
  const familyPaid = new Map<string, number>();
  const familyShare = new Map<string, number>();
  
  // Initialize
  families.forEach(f => {
    familyPaid.set(f.id, 0);
    familyShare.set(f.id, 0);
  });
  
  // Create member to family mapping
  const memberToFamily = new Map<string, string>();
  members.forEach(m => memberToFamily.set(m.id, m.familyId));
  
  expenses.forEach(expense => {
    // Add to family's paid total
    const payerFamily = memberToFamily.get(expense.paidById);
    if (payerFamily) {
      familyPaid.set(payerFamily, (familyPaid.get(payerFamily) || 0) + expense.amount);
    }
    
    // Add to each family's share
    expense.splits.forEach(split => {
      const memberFamily = memberToFamily.get(split.memberId);
      if (memberFamily) {
        familyShare.set(memberFamily, (familyShare.get(memberFamily) || 0) + split.amount);
      }
    });
  });
  
  return families.map(f => ({
    familyId: f.id,
    paid: Math.round((familyPaid.get(f.id) || 0) * 100) / 100,
    share: Math.round((familyShare.get(f.id) || 0) * 100) / 100,
    netBalance: Math.round(((familyPaid.get(f.id) || 0) - (familyShare.get(f.id) || 0)) * 100) / 100,
  }));
}

// Generate settlement text for copying
export function generateSettlementText(
  settlements: Settlement[],
  members: Member[],
  currency: string
): string {
  const memberMap = new Map(members.map(m => [m.id, m.name]));
  
  if (settlements.length === 0) {
    return "✅ All settled! No payments needed.";
  }
  
  const lines = ["💰 Settlement Summary\n"];
  
  settlements.forEach((s, index) => {
    const fromName = memberMap.get(s.from) || 'Unknown';
    const toName = memberMap.get(s.to) || 'Unknown';
    lines.push(`${index + 1}. ${fromName} → ${toName}: ${currency}${s.amount.toLocaleString()}`);
  });
  
  return lines.join('\n');
}
