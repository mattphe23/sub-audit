// Shared types between client and server

export type BillingCycle = 'monthly' | 'quarterly' | 'annual' | 'weekly' | 'one-time';

export interface Subscription {
  id: string;
  userId: string;
  name: string;
  vendor: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  category: string | null;
  nextBillingDate: string | null;
  isActive: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  planStatus: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalSubscriptions: number;
  monthlyTotal: number;
  annualTotal: number;
  byCategory: Record<string, number>;
}
