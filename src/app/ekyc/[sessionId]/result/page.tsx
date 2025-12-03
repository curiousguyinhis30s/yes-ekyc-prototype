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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1A1E47] to-[#2a3060]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-[#FF0084] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white/80 text-sm uppercase tracking-wide">Loading Results</p>
        </div>
      </div>
    );
  }

  const eligibleCount = devices.filter(d => d.minCreditTier >= (userTier?.tier || 5)).length;
  const isEligible = userTier && userTier.tier < 5;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header showBackButton title="Verification Complete" />

      <main className="flex-1 pt-16 pb-8">
        {/* Hero Banner */}
        <div className={`
          py-8 px-4 text-center
          ${isEligible
            ? 'bg-gradient-to-br from-[#1A1E47] via-[#2F3BF5] to-[#FF0084]'
            : 'bg-gradient-to-br from-gray-700 to-gray-800'
          }
        `}>
          <div className="max-w-md mx-auto space-y-4">
            {/* Success/Fail Icon */}
            <div className={`
              w-20 h-20 mx-auto rounded-full flex items-center justify-center
              ${isEligible ? 'bg-white/20' : 'bg-white/10'}
            `}>
              {isEligible ? (
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-10 h-10 text-white/70" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
            </div>

            <h1 className="text-2xl font-bold text-white">
              {isEligible ? 'Verification Successful!' : 'Verification Complete'}
            </h1>

            {/* Credit Score Circle */}
            <div className="relative inline-block">
              <div className="w-28 h-28 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border-4 border-white/30">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">
                    {demoScore ?? session?.creditScore ?? 650}
                  </div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wider">CTOS Score</div>
                </div>
              </div>
            </div>

            {/* Tier Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/20 backdrop-blur">
              <span className="font-bold text-white uppercase tracking-wide text-sm">{userTier?.name}</span>
            </div>

            {/* Eligible Devices Count */}
            {isEligible && (
              <div className="pt-2">
                <span className="text-5xl font-bold text-white">{eligibleCount}</span>
                <p className="text-white/80 text-sm mt-1">Devices You Can Get</p>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-md mx-auto px-4 space-y-6 -mt-4">
          {/* Demo Controls Card */}
          <Card variant="elevated" className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1A1E47]">Demo Controls</span>
              <button
                onClick={() => setShowDemoSlider(!showDemoSlider)}
                className="text-xs text-[#FF0084] hover:underline font-semibold uppercase tracking-wide"
              >
                {showDemoSlider ? 'Hide' : 'Adjust Score'}
              </button>
            </div>

            {showDemoSlider && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Credit Score:</span>
                  <span className="font-bold text-[#FF0084]">{demoScore ?? session?.creditScore ?? 650}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="850"
                  value={demoScore ?? session?.creditScore ?? 650}
                  onChange={(e) => handleDemoScoreChange(parseInt(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-full appearance-none cursor-pointer accent-[#FF0084]"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>300 (Low)</span>
                  <span>850 (Excellent)</span>
                </div>
                <p className="text-[10px] text-gray-400 text-center">
                  Drag to simulate different credit scores and see eligible devices change
                </p>
              </div>
            )}
          </Card>

          {/* Not Eligible Warning */}
          {userTier?.tier === 5 && (
            <Card className="bg-red-50 border-2 border-red-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-red-700 uppercase tracking-wide text-sm">Not Eligible for Financing</h3>
                  <p className="text-sm text-red-600 mt-2">
                    Based on the current credit score, this customer is not eligible for device financing at this time.
                  </p>
                  <p className="text-xs text-red-500 mt-2">
                    Use the Demo Controls above to test different credit score scenarios.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Device Grid Section */}
          {isEligible && (
            <div className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#1A1E47]">Your Eligible Devices</h2>
                  <p className="text-sm text-gray-500">
                    Select any device below to proceed with financing
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-[#FF0084]">{eligibleCount}</div>
                  <div className="text-[10px] uppercase tracking-wide text-gray-400">Available</div>
                </div>
              </div>

              {/* Device Grid */}
              <DeviceGrid
                devices={devices}
                userTier={userTier}
                onDeviceSelect={(device) => {
                  console.log('Selected device:', device);
                  // Could add modal or navigation here
                }}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-6">
            <Button
              onClick={() => {
                // Share results
                if (navigator.share) {
                  navigator.share({
                    title: 'Yes.my Device Eligibility',
                    text: `Credit Score: ${demoScore ?? session?.creditScore}. ${eligibleCount} devices eligible!`,
                    url: window.location.href,
                  });
                } else {
                  // Fallback - copy to clipboard
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              fullWidth
              size="lg"
              variant="gradient"
            >
              Share Results
            </Button>
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              fullWidth
            >
              New Verification
            </Button>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-gray-400 pt-4">
            Powered by Yes.my eKYC • Verification ID: {sessionId.slice(0, 8)}
          </p>
        </div>
      </main>
    </div>
  );
}
