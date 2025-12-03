'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DeviceGrid from '@/components/ekyc/DeviceGrid';
import ProcessingScreen from '@/components/ekyc/ProcessingScreen';
import { EKYCSession, Device, CreditTier, CREDIT_TIERS, getTierFromScore } from '@/types';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default function ResultPage({ params }: PageProps) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<EKYCSession | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [userTier, setUserTier] = useState<CreditTier | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(true);
  const [demoScore, setDemoScore] = useState<number | null>(null);
  const [showDemoSlider, setShowDemoSlider] = useState(false);

  const fetchData = useCallback(async (score?: number) => {
    try {
      // Fetch session
      const sessionRes = await fetch(`/api/ekyc/${sessionId}`);
      const sessionData = await sessionRes.json();

      if (sessionData.success) {
        setSession(sessionData.data);

        // Use demo score if provided, otherwise use session score
        const creditScore = score ?? sessionData.data.creditScore ?? 650;
        const tier = getTierFromScore(creditScore);
        setUserTier(tier);

        // Fetch eligible devices
        const devicesRes = await fetch(`/api/devices/eligible?score=${creditScore}`);
        const devicesData = await devicesRes.json();

        if (devicesData.success) {
          setDevices(devicesData.data.devices);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDemoScoreChange = async (newScore: number) => {
    setDemoScore(newScore);
    await fetchData(newScore);
  };

  const handleProcessingComplete = () => {
    setProcessing(false);
  };

  if (processing) {
    return <ProcessingScreen onComplete={handleProcessingComplete} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FF0084] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const eligibleCount = devices.filter(d => d.minCreditTier >= (userTier?.tier || 5)).length;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header showBackButton title="Your Results" />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Credit Score Card */}
          <Card variant="elevated" className="text-center space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1A1E47]">Credit Score</h2>
              <button
                onClick={() => setShowDemoSlider(!showDemoSlider)}
                className="text-xs text-gray-400 hover:text-[#FF0084] transition-colors"
              >
                {showDemoSlider ? 'Hide Demo' : 'Demo Mode'}
              </button>
            </div>

            {/* Score Display */}
            <div className="relative">
              <div
                className="w-32 h-32 mx-auto rounded-full flex items-center justify-center"
                style={{ backgroundColor: userTier?.bgColor }}
              >
                <div className="text-center">
                  <div
                    className="text-4xl font-bold"
                    style={{ color: userTier?.color }}
                  >
                    {demoScore ?? session?.creditScore ?? 650}
                  </div>
                  <div className="text-xs text-gray-500">CTOS Score</div>
                </div>
              </div>
            </div>

            {/* Demo Slider */}
            {showDemoSlider && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Demo Score:</span>
                  <span className="font-semibold text-[#FF0084]">{demoScore ?? session?.creditScore ?? 650}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="850"
                  value={demoScore ?? session?.creditScore ?? 650}
                  onChange={(e) => handleDemoScoreChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FF0084]"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>300</span>
                  <span>850</span>
                </div>
              </div>
            )}

            {/* Tier Badge */}
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
              style={{ backgroundColor: userTier?.bgColor, color: userTier?.color }}
            >
              <span className="font-semibold">{userTier?.name}</span>
              <span className="text-sm opacity-75">Tier {userTier?.tier}</span>
            </div>

            {/* Customer Info */}
            {session?.customerName && (
              <div className="text-sm text-gray-500">
                Verified: <span className="font-medium text-[#1A1E47]">{session.customerName}</span>
              </div>
            )}
          </Card>

          {/* Eligibility Summary */}
          <Card className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-[#FF0084]">{eligibleCount}</div>
              <div className="text-sm text-gray-500">Devices Eligible</div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          </Card>

          {/* Not Eligible Warning */}
          {userTier?.tier === 5 && (
            <Card className="bg-red-50 border border-red-100">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-red-700">Not Eligible</h3>
                  <p className="text-sm text-red-600 mt-1">
                    Based on the current credit score, this customer is not eligible for device financing.
                    Please use the demo slider to test different scores.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Device Grid */}
          {userTier && userTier.tier < 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1A1E47]">Eligible Devices</h3>
              <DeviceGrid
                devices={devices}
                userTier={userTier}
                onDeviceSelect={(device) => {
                  console.log('Selected device:', device);
                }}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-4">
            <Button
              onClick={() => {
                // Share results
                if (navigator.share) {
                  navigator.share({
                    title: 'Yes.my Device Eligibility',
                    text: `Credit Score: ${demoScore ?? session?.creditScore}. ${eligibleCount} devices eligible!`,
                    url: window.location.href,
                  });
                }
              }}
              fullWidth
              size="lg"
            >
              Share Results with Customer
            </Button>
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              fullWidth
            >
              Start New Verification
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
