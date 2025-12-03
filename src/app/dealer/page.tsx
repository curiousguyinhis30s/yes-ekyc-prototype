'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { CREDIT_TIERS } from '@/types';

interface Session {
  id: string;
  customerName?: string;
  customerPhone?: string;
  status: string;
  creditScore?: number;
  creditTier?: number;
  createdAt: string;
  verifiedAt?: string;
}

export default function DealerDashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [demoScore, setDemoScore] = useState(700);
  const [isSettingScore, setIsSettingScore] = useState(false);

  // Demo: Generate sample sessions
  useEffect(() => {
    const sampleSessions: Session[] = [
      {
        id: 'ekyc-demo-001',
        customerName: 'Ahmad bin Abdullah',
        customerPhone: '+60 12-345 6789',
        status: 'verified',
        creditScore: 720,
        creditTier: 2,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        verifiedAt: new Date(Date.now() - 3500000).toISOString(),
      },
      {
        id: 'ekyc-demo-002',
        customerName: 'Siti Nurhaliza',
        status: 'verified',
        creditScore: 580,
        creditTier: 3,
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        verifiedAt: new Date(Date.now() - 7100000).toISOString(),
      },
      {
        id: 'ekyc-demo-003',
        status: 'pending',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ];
    setSessions(sampleSessions);
  }, []);

  const handleSetDemoScore = async () => {
    setIsSettingScore(true);
    try {
      await fetch('/api/ctos/check', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: demoScore }),
      });
    } catch (error) {
      console.error('Error setting demo score:', error);
    }
    setIsSettingScore(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'failed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTierInfo = (tier: number) => {
    return CREDIT_TIERS.find(t => t.tier === tier);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#1A1E47]">Dashboard</h1>
              <p className="text-sm text-gray-500">Demo Dealer Portal</p>
            </div>
            <Link href="/">
              <Button size="sm">New Link</Button>
            </Link>
          </div>

          {/* Demo Controls */}
          <Card variant="outlined" className="bg-yellow-50 border-yellow-200">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">🎮</span>
              <h3 className="font-semibold text-[#1A1E47]">Demo Controls</h3>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Next CTOS Score:</span>
                  <span className="font-bold text-[#FF0084]">{demoScore}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="850"
                  value={demoScore}
                  onChange={(e) => setDemoScore(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FF0084]"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>Not Eligible</span>
                  <span>Budget</span>
                  <span>Mid</span>
                  <span>Premium</span>
                  <span>Flagship</span>
                </div>
              </div>

              <Button
                onClick={handleSetDemoScore}
                isLoading={isSettingScore}
                variant="secondary"
                fullWidth
                size="sm"
              >
                Set Demo Score for Next Check
              </Button>

              <p className="text-xs text-gray-500 text-center">
                This score will be used for the next eKYC verification
              </p>
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center p-3">
              <div className="text-2xl font-bold text-[#FF0084]">{sessions.length}</div>
              <div className="text-xs text-gray-500">Total</div>
            </Card>
            <Card className="text-center p-3">
              <div className="text-2xl font-bold text-green-600">
                {sessions.filter(s => s.status === 'verified').length}
              </div>
              <div className="text-xs text-gray-500">Verified</div>
            </Card>
            <Card className="text-center p-3">
              <div className="text-2xl font-bold text-yellow-600">
                {sessions.filter(s => s.status === 'pending').length}
              </div>
              <div className="text-xs text-gray-500">Pending</div>
            </Card>
          </div>

          {/* Recent Sessions */}
          <div className="space-y-3">
            <h3 className="font-semibold text-[#1A1E47]">Recent Sessions</h3>

            {sessions.map((session) => {
              const tierInfo = session.creditTier ? getTierInfo(session.creditTier) : null;

              return (
                <Card key={session.id} className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-[#1A1E47]">
                        {session.customerName || 'Pending verification'}
                      </p>
                      {session.customerPhone && (
                        <p className="text-sm text-gray-500">{session.customerPhone}</p>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                      {session.status}
                    </span>
                  </div>

                  {session.status === 'verified' && session.creditScore && (
                    <div className="flex items-center gap-4 pt-2 border-t">
                      <div>
                        <div className="text-sm text-gray-500">Score</div>
                        <div className="font-bold text-[#1A1E47]">{session.creditScore}</div>
                      </div>
                      {tierInfo && (
                        <div
                          className="px-3 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: tierInfo.bgColor, color: tierInfo.color }}
                        >
                          {tierInfo.name}
                        </div>
                      )}
                      <Link href={`/ekyc/${session.id}/result`} className="ml-auto">
                        <Button size="sm" variant="ghost">
                          View →
                        </Button>
                      </Link>
                    </div>
                  )}

                  {session.status === 'pending' && (
                    <div className="pt-2 border-t">
                      <div className="flex items-center gap-2 text-sm text-yellow-600">
                        <svg className="w-4 h-4 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        Waiting for customer to complete verification
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-400">
                    Created {new Date(session.createdAt).toLocaleString()}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Credit Tiers Reference */}
          <Card className="space-y-3">
            <h3 className="font-semibold text-[#1A1E47]">Credit Tier Reference</h3>
            <div className="space-y-2">
              {CREDIT_TIERS.slice(0, 4).map((tier) => (
                <div key={tier.tier} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tier.color }}
                    />
                    <span className="text-gray-600">{tier.name}</span>
                  </div>
                  <span className="font-medium text-[#1A1E47]">
                    {tier.minScore}+ score
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
