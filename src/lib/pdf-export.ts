import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { TripWithData, ExpenseCategory } from './db';
import { calculateBalances, minimizeSettlements, calculateFamilyBalances } from './settlements';
import { format, parseISO } from 'date-fns';

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: '🍽️ Food',
  transport: '🚗 Transport',
  stay: '🏨 Stay',
  activity: '🎯 Activity',
  shopping: '🛍️ Shopping',
  other: '📦 Other',
};

const COLORS = {
  primary: [20, 128, 125] as [number, number, number],
  accent: [236, 103, 80] as [number, number, number],
  text: [30, 41, 59] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  light: [248, 250, 252] as [number, number, number],
};

export async function exportTripPDF(data: TripWithData, currency: string): Promise<void> {
  const { trip, families, members, expenses, events } = data;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Helper functions
  const addHeader = (text: string, y: number) => {
    doc.setFontSize(16);
    doc.setTextColor(...COLORS.primary);
    doc.setFont('helvetica', 'bold');
    doc.text(text, 14, y);
    doc.setDrawColor(...COLORS.primary);
    doc.setLineWidth(0.5);
    doc.line(14, y + 2, pageWidth - 14, y + 2);
    return y + 12;
  };
  
  const addSubHeader = (text: string, y: number) => {
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.text);
    doc.setFont('helvetica', 'bold');
    doc.text(text, 14, y);
    return y + 8;
  };
  
  const checkNewPage = (y: number, needed: number = 30) => {
    if (y + needed > pageHeight - 20) {
      doc.addPage();
      return 20;
    }
    return y;
  };
  
  // ===== COVER PAGE =====
  // Background gradient effect
  doc.setFillColor(...COLORS.light);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // Header bar
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, pageWidth, 60, 'F');
  
  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('VOYAGR', pageWidth / 2, 25, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Travel Expense Report', pageWidth / 2, 38, { align: 'center' });
  
  // Trip name
  doc.setTextColor(...COLORS.text);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(trip.name, pageWidth / 2, 85, { align: 'center' });
  
  // Dates
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  const dateRange = `${format(parseISO(trip.startDate), 'MMM d, yyyy')} - ${format(parseISO(trip.endDate), 'MMM d, yyyy')}`;
  doc.text(dateRange, pageWidth / 2, 98, { align: 'center' });
  
  // Route
  if (trip.destinations.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.primary);
    const route = trip.destinations.join(' → ');
    doc.text(route, pageWidth / 2, 112, { align: 'center' });
  }
  
  // Summary box
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(30, 130, pageWidth - 60, 50, 5, 5, 'F');
  doc.setDrawColor(...COLORS.primary);
  doc.roundedRect(30, 130, pageWidth - 60, 50, 5, 5, 'S');
  
  doc.setTextColor(...COLORS.text);
  doc.setFontSize(12);
  doc.text('Total Spent', pageWidth / 2, 145, { align: 'center' });
  
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  doc.text(`${currency}${totalSpent.toLocaleString()}`, pageWidth / 2, 168, { align: 'center' });
  
  // Stats
  let statsY = 200;
  const stats = [
    { label: 'Travelers', value: members.length.toString() },
    { label: 'Families', value: families.length.toString() },
    { label: 'Expenses', value: expenses.length.toString() },
    { label: 'Events', value: events.length.toString() },
  ];
  
  const statWidth = (pageWidth - 40) / 4;
  stats.forEach((stat, i) => {
    const x = 20 + statWidth * i + statWidth / 2;
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.primary);
    doc.text(stat.value, x, statsY, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(stat.label, x, statsY + 10, { align: 'center' });
  });
  
  // Families list
  statsY = 235;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.text);
  doc.setFont('helvetica', 'bold');
  doc.text('Families:', 20, statsY);
  
  doc.setFont('helvetica', 'normal');
  families.forEach((family, i) => {
    const familyMembers = members.filter(m => m.familyId === family.id);
    doc.text(`• ${family.name} (${familyMembers.map(m => m.name).join(', ')})`, 25, statsY + 8 + i * 7);
  });
  
  // ===== EXPENSES BY DAY =====
  doc.addPage();
  let y = 20;
  y = addHeader('Day-wise Expenses', y);
  
  // Group expenses by date
  const expensesByDate = expenses.reduce((acc, expense) => {
    if (!acc[expense.date]) acc[expense.date] = [];
    acc[expense.date].push(expense);
    return acc;
  }, {} as Record<string, typeof expenses>);
  
  const sortedDates = Object.keys(expensesByDate).sort();
  
  for (const date of sortedDates) {
    y = checkNewPage(y, 40);
    
    const dayExpenses = expensesByDate[date];
    const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.text);
    doc.text(`${format(parseISO(date), 'EEEE, MMM d, yyyy')}`, 14, y);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(`Total: ${currency}${dayTotal.toLocaleString()}`, pageWidth - 14, y, { align: 'right' });
    y += 4;
    
    const tableData = dayExpenses.map(expense => {
      const payer = members.find(m => m.id === expense.paidById);
      return [
        expense.time,
        CATEGORY_LABELS[expense.category],
        `${currency}${expense.amount.toLocaleString()}`,
        payer?.name || 'Unknown',
        expense.description || '-',
      ];
    });
    
    autoTable(doc, {
      startY: y,
      head: [['Time', 'Category', 'Amount', 'Paid By', 'Description']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: COLORS.primary,
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 9,
      },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 35 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30 },
        4: { cellWidth: 'auto' },
      },
      margin: { left: 14, right: 14 },
    });
    
    y = (doc as any).lastAutoTable.finalY + 10;
  }
  
  // ===== CATEGORY SUMMARY =====
  doc.addPage();
  y = 20;
  y = addHeader('Category Summary', y);
  
  const categoryTotals: Record<ExpenseCategory, number> = {
    food: 0,
    transport: 0,
    stay: 0,
    activity: 0,
    shopping: 0,
    other: 0,
  };
  
  expenses.forEach(e => {
    categoryTotals[e.category] += e.amount;
  });
  
  const categoryData = Object.entries(categoryTotals)
    .filter(([, amount]) => amount > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([category, amount]) => [
      CATEGORY_LABELS[category as ExpenseCategory],
      `${currency}${amount.toLocaleString()}`,
      `${((amount / totalSpent) * 100).toFixed(1)}%`,
    ]);
  
  autoTable(doc, {
    startY: y,
    head: [['Category', 'Amount', 'Percentage']],
    body: categoryData,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 10,
    },
    margin: { left: 14, right: 14 },
  });
  
  y = (doc as any).lastAutoTable.finalY + 15;
  
  // ===== SETTLEMENTS =====
  y = checkNewPage(y, 60);
  y = addHeader('Settlements', y);
  
  const balances = calculateBalances(expenses, members);
  const settlements = minimizeSettlements(balances);
  
  if (settlements.length === 0) {
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.primary);
    doc.text('✓ All settled! No payments needed.', 14, y);
    y += 15;
  } else {
    const settlementData = settlements.map((s, i) => {
      const fromMember = members.find(m => m.id === s.from);
      const toMember = members.find(m => m.id === s.to);
      return [
        (i + 1).toString(),
        fromMember?.name || 'Unknown',
        '→',
        toMember?.name || 'Unknown',
        `${currency}${s.amount.toLocaleString()}`,
      ];
    });
    
    autoTable(doc, {
      startY: y,
      head: [['#', 'From', '', 'To', 'Amount']],
      body: settlementData,
      theme: 'striped',
      headStyles: {
        fillColor: COLORS.accent,
        fontSize: 10,
      },
      bodyStyles: {
        fontSize: 10,
      },
      columnStyles: {
        0: { cellWidth: 15 },
        2: { cellWidth: 15, halign: 'center' },
      },
      margin: { left: 14, right: 14 },
    });
    
    y = (doc as any).lastAutoTable.finalY + 15;
  }
  
  // ===== FAMILY BREAKDOWN =====
  y = checkNewPage(y, 60);
  y = addHeader('Family Breakdown', y);
  
  const familyBalances = calculateFamilyBalances(expenses, members, families);
  
  const familyData = familyBalances.map(fb => {
    const family = families.find(f => f.id === fb.familyId);
    const status = fb.netBalance > 0 ? 'Gets back' : fb.netBalance < 0 ? 'Owes' : 'Settled';
    return [
      family?.name || 'Unknown',
      `${currency}${fb.paid.toLocaleString()}`,
      `${currency}${fb.share.toLocaleString()}`,
      `${fb.netBalance >= 0 ? '+' : ''}${currency}${fb.netBalance.toLocaleString()}`,
      status,
    ];
  });
  
  autoTable(doc, {
    startY: y,
    head: [['Family', 'Paid', 'Share', 'Net Balance', 'Status']],
    body: familyData,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 10,
    },
    margin: { left: 14, right: 14 },
  });
  
  y = (doc as any).lastAutoTable.finalY + 15;
  
  // ===== EVENTS TIMELINE =====
  if (events.length > 0) {
    doc.addPage();
    y = 20;
    y = addHeader('Event Timeline', y);
    
    const eventsByDate = events.reduce((acc, event) => {
      if (!acc[event.date]) acc[event.date] = [];
      acc[event.date].push(event);
      return acc;
    }, {} as Record<string, typeof events>);
    
    const sortedEventDates = Object.keys(eventsByDate).sort();
    
    for (const date of sortedEventDates) {
      y = checkNewPage(y, 30);
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLORS.primary);
      doc.text(format(parseISO(date), 'EEEE, MMM d, yyyy'), 14, y);
      y += 6;
      
      const dayEvents = eventsByDate[date].sort((a, b) => a.time.localeCompare(b.time));
      
      const eventData = dayEvents.map(event => [
        event.time,
        event.title,
        event.location || '-',
        event.notes || '-',
      ]);
      
      autoTable(doc, {
        startY: y,
        head: [['Time', 'Event', 'Location', 'Notes']],
        body: eventData,
        theme: 'striped',
        headStyles: {
          fillColor: COLORS.primary,
          fontSize: 9,
        },
        bodyStyles: {
          fontSize: 9,
        },
        margin: { left: 14, right: 14 },
      });
      
      y = (doc as any).lastAutoTable.finalY + 10;
    }
  }
  
  // ===== FOOTER ON ALL PAGES =====
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(`Voyagr - ${trip.name}`, 14, pageHeight - 10);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
  }
  
  // Save
  const fileName = `Voyagr-${trip.name.replace(/[^a-zA-Z0-9]/g, '-')}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
  doc.save(fileName);
}
