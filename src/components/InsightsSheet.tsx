import { motion } from 'framer-motion';
import { BottomSheet } from './BottomSheet';
import { Expense, Member, Family } from '@/lib/db';
import { calculateFamilyBalances, calculateBalances, minimizeSettlements } from '@/lib/settlements';
import { useCurrency } from '@/contexts/CurrencyContext';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { format, parseISO } from 'date-fns';
import { getFamilyColorClass } from './FamilyAvatar';
import { SettlementFlow } from './SettlementFlow';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface InsightsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
  members: Member[];
  families: Family[];
}

type TabType = 'overview' | 'categories' | 'daily' | 'settlements';

export function InsightsSheet({
  isOpen,
  onClose,
  expenses,
  members,
  families,
}: InsightsSheetProps) {
  const { currency } = useCurrency();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Category breakdown
  const categoryData = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const pieData = Object.entries(categoryData).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));
  
  const CATEGORY_COLORS = ['#ec6750', '#0ea5e9', '#8b5cf6', '#22c55e', '#ec4899', '#64748b'];
  
  // Daily breakdown
  const dailyData = expenses.reduce((acc, expense) => {
    acc[expense.date] = (acc[expense.date] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const barData = Object.entries(dailyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({
      date: format(parseISO(date), 'MMM d'),
      amount,
    }));
  
  // Stats
  const avgPerDay = barData.length > 0 ? totalSpent / barData.length : 0;
  const highestDay = barData.reduce((max, day) => day.amount > max.amount ? day : max, { date: '', amount: 0 });
  
  // Settlements
  const balances = calculateBalances(expenses, members);
  const settlements = minimizeSettlements(balances);
  const familyBalances = calculateFamilyBalances(expenses, members, families);
  
  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'categories', label: 'Categories' },
    { id: 'daily', label: 'Daily' },
    { id: 'settlements', label: 'Settle' },
  ];
  
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Insights">
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-background shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Total */}
          <div className="text-center py-6 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl">
            <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
            <p className="text-4xl font-bold text-primary">
              {currency}{totalSpent.toLocaleString()}
            </p>
          </div>
          
          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card rounded-xl p-4 shadow-sm">
              <p className="text-sm text-muted-foreground">Avg / Day</p>
              <p className="text-xl font-bold">{currency}{Math.round(avgPerDay).toLocaleString()}</p>
            </div>
            <div className="bg-card rounded-xl p-4 shadow-sm">
              <p className="text-sm text-muted-foreground">Highest Day</p>
              <p className="text-xl font-bold">{currency}{Math.round(highestDay.amount).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{highestDay.date}</p>
            </div>
            <div className="bg-card rounded-xl p-4 shadow-sm">
              <p className="text-sm text-muted-foreground">Expenses</p>
              <p className="text-xl font-bold">{expenses.length}</p>
            </div>
            <div className="bg-card rounded-xl p-4 shadow-sm">
              <p className="text-sm text-muted-foreground">Members</p>
              <p className="text-xl font-bold">{members.length}</p>
            </div>
          </div>
        </motion.div>
      )}
      
      {activeTab === 'categories' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {pieData.length > 0 ? (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={index} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-2">
                {pieData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between p-3 bg-card rounded-xl">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                      />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{currency}{item.value.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {((item.value / totalSpent) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-center text-muted-foreground py-8">No expenses yet</p>
          )}
        </motion.div>
      )}
      
      {activeTab === 'daily' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {barData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [`${currency}${value.toLocaleString()}`, 'Amount']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No expenses yet</p>
          )}
        </motion.div>
      )}
      
      {activeTab === 'settlements' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <SettlementFlow
            settlements={settlements}
            members={members}
            families={families}
          />
          
          {familyBalances.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Family Breakdown</h3>
              <div className="space-y-2">
                {familyBalances.map(fb => {
                  const family = families.find(f => f.id === fb.familyId);
                  return (
                    <div
                      key={fb.familyId}
                      className={cn(
                        'p-4 rounded-xl bg-card border-l-4',
                        family && `border-l-family-${(family.colorIndex % 8) + 1}`
                      )}
                      style={{
                        borderLeftColor: family ? `hsl(var(--family-${(family.colorIndex % 8) + 1}))` : undefined
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{family?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Paid: {currency}{fb.paid.toLocaleString()} • Share: {currency}{fb.share.toLocaleString()}
                          </p>
                        </div>
                        <div className={cn(
                          'text-right font-bold',
                          fb.netBalance > 0 ? 'text-success' : fb.netBalance < 0 ? 'text-destructive' : 'text-muted-foreground'
                        )}>
                          {fb.netBalance >= 0 ? '+' : ''}{currency}{fb.netBalance.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </BottomSheet>
  );
}
