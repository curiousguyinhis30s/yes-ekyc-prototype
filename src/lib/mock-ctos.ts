import { CTOSResponse, getTierFromScore } from '@/types';

// Demo mode: Store the demo score globally
let demoScore: number | null = null;

export function setDemoScore(score: number) {
  demoScore = score;
}

export function getDemoScore(): number | null {
  return demoScore;
}

export function clearDemoScore() {
  demoScore = null;
}

// Simulated CTOS check - in production, this would call the real CTOS API
export async function mockCTOSCheck(icNumber: string): Promise<CTOSResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // If demo score is set, use it
  if (demoScore !== null) {
    const tier = getTierFromScore(demoScore);
    return {
      success: true,
      score: demoScore,
      tier: tier.tier,
      creditLimit: calculateCreditLimit(demoScore),
      riskLevel: getRiskLevel(demoScore),
      timestamp: new Date().toISOString(),
    };
  }

  // Otherwise, generate a random but realistic score based on IC pattern
  // This creates consistent results for the same IC number
  const hash = simpleHash(icNumber);
  const score = 450 + (hash % 400); // Score between 450-850

  const tier = getTierFromScore(score);

  return {
    success: true,
    score,
    tier: tier.tier,
    creditLimit: calculateCreditLimit(score),
    riskLevel: getRiskLevel(score),
    timestamp: new Date().toISOString(),
  };
}

function calculateCreditLimit(score: number): number {
  if (score >= 750) return 15000;
  if (score >= 650) return 10000;
  if (score >= 550) return 5000;
  if (score >= 450) return 2000;
  return 0;
}

function getRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (score >= 700) return 'LOW';
  if (score >= 550) return 'MEDIUM';
  return 'HIGH';
}

// Simple hash function for consistent demo results
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// Mock IC validation
export function validateICNumber(ic: string): boolean {
  // Malaysian IC format: YYMMDD-SS-NNNN
  const cleanIC = ic.replace(/-/g, '');
  if (cleanIC.length !== 12) return false;
  if (!/^\d{12}$/.test(cleanIC)) return false;

  // Validate date portion (first 6 digits)
  const year = parseInt(cleanIC.substring(0, 2));
  const month = parseInt(cleanIC.substring(2, 4));
  const day = parseInt(cleanIC.substring(4, 6));

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  return true;
}

// Extract name from IC for demo
export function extractInfoFromIC(ic: string): { birthYear: number; state: string; gender: string } {
  const cleanIC = ic.replace(/-/g, '');
  const yearPrefix = parseInt(cleanIC.substring(0, 2));
  const birthYear = yearPrefix > 30 ? 1900 + yearPrefix : 2000 + yearPrefix;

  const stateCode = cleanIC.substring(6, 8);
  const state = getStateFromCode(stateCode);

  const lastDigit = parseInt(cleanIC.substring(11, 12));
  const gender = lastDigit % 2 === 1 ? 'Male' : 'Female';

  return { birthYear, state, gender };
}

function getStateFromCode(code: string): string {
  const states: Record<string, string> = {
    '01': 'Johor', '02': 'Kedah', '03': 'Kelantan', '04': 'Melaka',
    '05': 'Negeri Sembilan', '06': 'Pahang', '07': 'Pulau Pinang',
    '08': 'Perak', '09': 'Perlis', '10': 'Selangor', '11': 'Terengganu',
    '12': 'Sabah', '13': 'Sarawak', '14': 'Kuala Lumpur', '15': 'Labuan',
    '16': 'Putrajaya',
  };
  return states[code] || 'Malaysia';
}
