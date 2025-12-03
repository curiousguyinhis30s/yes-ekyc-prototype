// Device Types
export interface Device {
  id: string;
  name: string;
  brand: string;
  model: string;
  price: number;
  minCreditTier: number; // 1=flagship, 2=premium, 3=mid-range, 4=budget
  category: 'flagship' | 'premium' | 'mid-range' | 'budget';
  imageUrl: string;
  specs: {
    storage: string;
    ram: string;
    display: string;
    camera: string;
  };
  isActive: boolean;
}

// Credit Tier Types
export interface CreditTier {
  tier: number;
  name: string;
  minScore: number;
  maxScore: number;
  category: Device['category'];
  color: string;
  bgColor: string;
}

export const CREDIT_TIERS: CreditTier[] = [
  { tier: 1, name: 'Flagship', minScore: 750, maxScore: 850, category: 'flagship', color: '#8B5CF6', bgColor: '#EDE9FE' },
  { tier: 2, name: 'Premium', minScore: 650, maxScore: 749, category: 'premium', color: '#3B82F6', bgColor: '#DBEAFE' },
  { tier: 3, name: 'Mid-Range', minScore: 550, maxScore: 649, category: 'mid-range', color: '#10B981', bgColor: '#D1FAE5' },
  { tier: 4, name: 'Budget', minScore: 450, maxScore: 549, category: 'budget', color: '#F59E0B', bgColor: '#FEF3C7' },
  { tier: 5, name: 'Not Eligible', minScore: 0, maxScore: 449, category: 'budget', color: '#EF4444', bgColor: '#FEE2E2' },
];

// eKYC Session Types
export type SessionStatus = 'pending' | 'mykad_captured' | 'selfie_captured' | 'processing' | 'verified' | 'failed';

export interface EKYCSession {
  id: string;
  dealerId: string;
  dealerName?: string;
  customerPhone?: string;
  customerName?: string;
  status: SessionStatus;
  creditScore?: number;
  creditTier?: number;
  mykadData?: MyKadData;
  createdAt: string;
  verifiedAt?: string;
  expiresAt: string;
}

export interface MyKadData {
  name: string;
  icNumber: string;
  address?: string;
  dateOfBirth?: string;
  gender?: string;
}

// CTOS Response Types
export interface CTOSResponse {
  success: boolean;
  score: number;
  tier: number;
  creditLimit: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: string;
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Dealer Types
export interface Dealer {
  id: string;
  name: string;
  phone: string;
  storeName: string;
  region: string;
  isActive: boolean;
}

// Helper function to get tier from score
export function getTierFromScore(score: number): CreditTier {
  return CREDIT_TIERS.find(t => score >= t.minScore && score <= t.maxScore) || CREDIT_TIERS[4];
}

// Helper to get eligible devices
export function getEligibleDevices(devices: Device[], creditTier: number): Device[] {
  return devices.filter(d => d.minCreditTier >= creditTier && d.isActive);
}
