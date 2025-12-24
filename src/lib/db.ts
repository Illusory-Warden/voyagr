import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { v4 as uuid } from 'uuid';

// Types
export interface Family {
  id: string;
  name: string;
  colorIndex: number;
  tripId: string;
  createdAt: number;
}

export interface Member {
  id: string;
  name: string;
  familyId: string;
  tripId: string;
  avatar?: string;
  createdAt: number;
}

export interface Trip {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  destinations: string[];
  coverColor: number;
  createdAt: number;
  updatedAt: number;
}

export type ExpenseCategory = 'food' | 'transport' | 'stay' | 'activity' | 'shopping' | 'other';
export type SplitMode = 'equal' | 'custom' | 'family';

export interface ExpenseSplit {
  memberId: string;
  amount: number;
}

export interface Expense {
  id: string;
  tripId: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  paidById: string;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  date: string;
  time: string;
  notes?: string;
  eventId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface TripEvent {
  id: string;
  tripId: string;
  title: string;
  date: string;
  time: string;
  location?: string;
  notes?: string;
  linkedExpenseIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  id: string;
  theme: 'light' | 'dark' | 'amoled';
  currency: string;
  lastPayerId?: string;
  lastSplitMode?: SplitMode;
}

interface VoyagrDB extends DBSchema {
  trips: {
    key: string;
    value: Trip;
    indexes: { 'by-created': number };
  };
  families: {
    key: string;
    value: Family;
    indexes: { 'by-trip': string };
  };
  members: {
    key: string;
    value: Member;
    indexes: { 'by-trip': string; 'by-family': string };
  };
  expenses: {
    key: string;
    value: Expense;
    indexes: { 'by-trip': string; 'by-date': string };
  };
  events: {
    key: string;
    value: TripEvent;
    indexes: { 'by-trip': string; 'by-date': string };
  };
  settings: {
    key: string;
    value: Settings;
  };
}

let dbInstance: IDBPDatabase<VoyagrDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<VoyagrDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<VoyagrDB>('voyagr-db', 1, {
    upgrade(db) {
      // Trips store
      const tripStore = db.createObjectStore('trips', { keyPath: 'id' });
      tripStore.createIndex('by-created', 'createdAt');

      // Families store
      const familyStore = db.createObjectStore('families', { keyPath: 'id' });
      familyStore.createIndex('by-trip', 'tripId');

      // Members store
      const memberStore = db.createObjectStore('members', { keyPath: 'id' });
      memberStore.createIndex('by-trip', 'tripId');
      memberStore.createIndex('by-family', 'familyId');

      // Expenses store
      const expenseStore = db.createObjectStore('expenses', { keyPath: 'id' });
      expenseStore.createIndex('by-trip', 'tripId');
      expenseStore.createIndex('by-date', 'date');

      // Events store
      const eventStore = db.createObjectStore('events', { keyPath: 'id' });
      eventStore.createIndex('by-trip', 'tripId');
      eventStore.createIndex('by-date', 'date');

      // Settings store
      db.createObjectStore('settings', { keyPath: 'id' });
    },
  });

  return dbInstance;
}

// Trip operations
export async function createTrip(trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Trip> {
  const db = await getDB();
  const now = Date.now();
  const newTrip: Trip = {
    ...trip,
    id: uuid(),
    createdAt: now,
    updatedAt: now,
  };
  await db.put('trips', newTrip);
  return newTrip;
}

export async function getTrips(): Promise<Trip[]> {
  const db = await getDB();
  return db.getAllFromIndex('trips', 'by-created');
}

export async function getTrip(id: string): Promise<Trip | undefined> {
  const db = await getDB();
  return db.get('trips', id);
}

export async function updateTrip(id: string, updates: Partial<Trip>): Promise<Trip | undefined> {
  const db = await getDB();
  const trip = await db.get('trips', id);
  if (!trip) return undefined;
  
  const updated = { ...trip, ...updates, updatedAt: Date.now() };
  await db.put('trips', updated);
  return updated;
}

export async function deleteTrip(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('trips', id);
  
  // Also delete related data
  const families = await db.getAllFromIndex('families', 'by-trip', id);
  const members = await db.getAllFromIndex('members', 'by-trip', id);
  const expenses = await db.getAllFromIndex('expenses', 'by-trip', id);
  const events = await db.getAllFromIndex('events', 'by-trip', id);
  
  for (const f of families) await db.delete('families', f.id);
  for (const m of members) await db.delete('members', m.id);
  for (const e of expenses) await db.delete('expenses', e.id);
  for (const ev of events) await db.delete('events', ev.id);
}

// Family operations
export async function createFamily(family: Omit<Family, 'id' | 'createdAt'>): Promise<Family> {
  const db = await getDB();
  const newFamily: Family = {
    ...family,
    id: uuid(),
    createdAt: Date.now(),
  };
  await db.put('families', newFamily);
  return newFamily;
}

export async function getFamiliesByTrip(tripId: string): Promise<Family[]> {
  const db = await getDB();
  return db.getAllFromIndex('families', 'by-trip', tripId);
}

export async function updateFamily(id: string, updates: Partial<Family>): Promise<Family | undefined> {
  const db = await getDB();
  const family = await db.get('families', id);
  if (!family) return undefined;
  
  const updated = { ...family, ...updates };
  await db.put('families', updated);
  return updated;
}

export async function deleteFamily(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('families', id);
}

// Member operations
export async function createMember(member: Omit<Member, 'id' | 'createdAt'>): Promise<Member> {
  const db = await getDB();
  const newMember: Member = {
    ...member,
    id: uuid(),
    createdAt: Date.now(),
  };
  await db.put('members', newMember);
  return newMember;
}

export async function getMembersByTrip(tripId: string): Promise<Member[]> {
  const db = await getDB();
  return db.getAllFromIndex('members', 'by-trip', tripId);
}

export async function getMembersByFamily(familyId: string): Promise<Member[]> {
  const db = await getDB();
  return db.getAllFromIndex('members', 'by-family', familyId);
}

export async function updateMember(id: string, updates: Partial<Member>): Promise<Member | undefined> {
  const db = await getDB();
  const member = await db.get('members', id);
  if (!member) return undefined;
  
  const updated = { ...member, ...updates };
  await db.put('members', updated);
  return updated;
}

export async function deleteMember(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('members', id);
}

// Expense operations
export async function createExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<Expense> {
  const db = await getDB();
  const now = Date.now();
  const newExpense: Expense = {
    ...expense,
    id: uuid(),
    createdAt: now,
    updatedAt: now,
  };
  await db.put('expenses', newExpense);
  return newExpense;
}

export async function getExpensesByTrip(tripId: string): Promise<Expense[]> {
  const db = await getDB();
  return db.getAllFromIndex('expenses', 'by-trip', tripId);
}

export async function updateExpense(id: string, updates: Partial<Expense>): Promise<Expense | undefined> {
  const db = await getDB();
  const expense = await db.get('expenses', id);
  if (!expense) return undefined;
  
  const updated = { ...expense, ...updates, updatedAt: Date.now() };
  await db.put('expenses', updated);
  return updated;
}

export async function deleteExpense(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('expenses', id);
}

// Event operations
export async function createEvent(event: Omit<TripEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<TripEvent> {
  const db = await getDB();
  const now = Date.now();
  const newEvent: TripEvent = {
    ...event,
    id: uuid(),
    createdAt: now,
    updatedAt: now,
  };
  await db.put('events', newEvent);
  return newEvent;
}

export async function getEventsByTrip(tripId: string): Promise<TripEvent[]> {
  const db = await getDB();
  return db.getAllFromIndex('events', 'by-trip', tripId);
}

export async function updateEvent(id: string, updates: Partial<TripEvent>): Promise<TripEvent | undefined> {
  const db = await getDB();
  const event = await db.get('events', id);
  if (!event) return undefined;
  
  const updated = { ...event, ...updates, updatedAt: Date.now() };
  await db.put('events', updated);
  return updated;
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('events', id);
}

// Settings operations
export async function getSettings(): Promise<Settings> {
  const db = await getDB();
  const settings = await db.get('settings', 'main');
  if (!settings) {
    const defaultSettings: Settings = {
      id: 'main',
      theme: 'light',
      currency: '₹',
    };
    await db.put('settings', defaultSettings);
    return defaultSettings;
  }
  return settings;
}

export async function updateSettings(updates: Partial<Settings>): Promise<Settings> {
  const db = await getDB();
  const settings = await getSettings();
  const updated = { ...settings, ...updates };
  await db.put('settings', updated);
  return updated;
}

// Utility function to get trip with all related data
export interface TripWithData {
  trip: Trip;
  families: Family[];
  members: Member[];
  expenses: Expense[];
  events: TripEvent[];
}

export async function getTripWithData(tripId: string): Promise<TripWithData | null> {
  const trip = await getTrip(tripId);
  if (!trip) return null;
  
  const [families, members, expenses, events] = await Promise.all([
    getFamiliesByTrip(tripId),
    getMembersByTrip(tripId),
    getExpensesByTrip(tripId),
    getEventsByTrip(tripId),
  ]);
  
  return { trip, families, members, expenses, events };
}
