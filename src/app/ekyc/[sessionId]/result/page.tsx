'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DeviceGrid from '@/components/ekyc/DeviceGrid';
import ProcessingScreen from '@/components/ekyc/ProcessingScreen';
import { EKYCSession, Device, CreditTier, getTierFromScore } from '@/types';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

// Default score for demo
const DEFAULT_CREDIT_SCORE = 720;

export default function ResultPage({ params }: PageProps) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<EKYCSession | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [userTier, setUserTier] = useState<CreditTier | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(true);
  const [demoScore, setDemoScore] = useState<number>(DEFAULT_CREDIT_SCORE);
  const [showDemoSlider, setShowDemoSlider] = useState(true); // Show by default for demo

  const fetchData = useCallback(async (score: number) => {
    try {
      // Try to fetch session, but don't fail if it doesn't exist
      try {
        const sessionRes = await fetch(`/api/ekyc/${sessionId}`);
        const sessionData = await sessionRes.json();
        if (sessionData.success) {
          setSession(sessionData.data);
          // Use session score if available and demo score not set
          if (sessionData.data.creditScore && score === DEFAULT_CREDIT_SCORE) {
            score = sessionData.data.creditScore;
            setDemoScore(score);
          }
        }
      } catch {
        // Session not found - continue with default data
        console.log('Using demo mode with default data');
      }

      // Calculate tier from score
      const tier = getTierFromScore(score);
      setUserTier(tier);

      // Fetch eligible devices
      const devicesRes = await fetch(`/api/devices/eligible?score=${score}`);
      const devicesData = await devicesRes.json();

      if (devicesData.success) {
        setDevices(devicesData.data.devices);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      // Set default tier even on error
      setUserTier(getTierFromScore(score));
    }
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    fetchData(demoScore);
  }, []);

  const handleDemoScoreChange = async (newScore: number) => {
    setDemoScore(newScore);
    setLoading(true);
    await fetchData(newScore);
  };

  const handleProcessingComplete = () => {
    setProcessing(false);
  };

  if (processing) {
    return <ProcessingScreen onComplete={handleProcessingComplete} />;
  }

  if (loading && !userTier) {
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
  const customerName = session?.customerName || 'Demo Customer';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header showBackButton title="Verification Complete" />

      <main className="flex-1 pt-16 pb-8">
        {/* Hero Banner */}
        <div className={`
          py-8 md:py-12 px-4 text-center
          ${isEligible
            ? 'bg-gradient-to-br from-[#1A1E47] via-[#2F3BF5] to-[#FF0084]'
            : 'bg-gradient-to-br from-gray-700 to-gray-800'
          }
        `}>
          <div className="max-w-4xl mx-auto">
            {/* Desktop: Side by side layout */}
            <div className="md:flex md:items-center md:justify-between md:gap-8">
              {/* Left: Status and Score */}
              <div className="md:flex-1 space-y-4">
                {/* Success/Fail Icon */}
                <div className={`
                  w-20 h-20 mx-auto md:mx-0 rounded-full flex items-center justify-center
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

                <div className="md:text-left">
                  <h1 className="text-2xl md:text-3xl font-bold text-white">
                    {isEligible ? 'Verification Successful!' : 'Verification Complete'}
                  </h1>
                  <p className="text-white/70 mt-2 text-sm md:text-base">
                    {customerName} • ID: {sessionId.slice(0, 8)}
                  </p>
                </div>
              </div>

              {/* Center: Credit Score Circle */}
              <div className="my-6 md:my-0">
                <div className="w-32 h-32 md:w-40 md:h-40 mx-auto rounded-full bg-white/10 backdrop-blur flex items-center justify-center border-4 border-white/30">
                  <div className="text-center">
                    <div className="text-4xl md:text-5xl font-bold text-white">
                      {demoScore}
                    </div>
                    <div className="text-[10px] md:text-xs text-white/60 uppercase tracking-wider">CTOS Score</div>
                  </div>
                </div>
              </div>

              {/* Right: Tier and Count */}
              <div className="md:flex-1 md:text-right space-y-4">
                {/* Tier Badge */}
                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/20 backdrop-blur">
                  <span className="font-bold text-white uppercase tracking-wide text-sm">{userTier?.name}</span>
                </div>

                {/* Eligible Devices Count */}
                {isEligible && (
                  <div className="pt-2">
                    <span className="text-5xl md:text-6xl font-bold text-white">{eligibleCount}</span>
                    <p className="text-white/80 text-sm mt-1">Devices Available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Sidebar */}
            <div className="md:col-span-1 space-y-6">
              {/* Demo Controls Card */}
              <Card variant="elevated" className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1A1E47]">Demo Controls</span>
                  <button
                    onClick={() => setShowDemoSlider(!showDemoSlider)}
                    className="text-xs text-[#FF0084] hover:underline font-semibold uppercase tracking-wide"
                  >
                    {showDemoSlider ? 'Hide' : 'Show'}
                  </button>
                </div>

                {showDemoSlider && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Credit Score:</span>
                      <span className="font-bold text-[#FF0084]">{demoScore}</span>
                    </div>
                    <input
                      type="range"
                      min="300"
                      max="850"
                      value={demoScore}
                      onChange={(e) => handleDemoScoreChange(parseInt(e.target.value))}
                      className="w-full h-3 bg-gray-200 rounded-full appearance-none cursor-pointer accent-[#FF0084]"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>300</span>
                      <span>850</span>
                    </div>

                    {/* Quick Score Buttons */}
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {[750, 650, 550, 400].map((score) => (
                        <button
                          key={score}
                          onClick={() => handleDemoScoreChange(score)}
                          className={`
                            py-2 rounded-lg text-xs font-semibold transition-all
                            ${demoScore === score
                              ? 'bg-[#FF0084] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }
                          `}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-gray-400 text-center pt-1">
                      Tap a score or drag to simulate different credit tiers
                    </p>
                  </div>
                )}
              </Card>

              {/* Credit Tier Info */}
              <Card className="space-y-3">
                <h3 className="text-sm font-semibold text-[#1A1E47] uppercase tracking-wide">Credit Tiers</h3>
                <div className="space-y-2">
                  {[
                    { tier: 1, name: 'Flagship', min: 750, color: '#8B5CF6' },
                    { tier: 2, name: 'Premium', min: 650, color: '#3B82F6' },
                    { tier: 3, name: 'Mid-Range', min: 550, color: '#10B981' },
                    { tier: 4, name: 'Budget', min: 450, color: '#F59E0B' },
                  ].map(({ tier, name, min, color }) => (
                    <div
                      key={tier}
                      className={`flex items-center justify-between p-2 rounded-lg transition-all ${
                        userTier?.tier === tier ? 'bg-gray-100 ring-2 ring-[#FF0084]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-sm font-medium text-gray-700">{name}</span>
                      </div>
                      <span className="text-xs text-gray-500">{min}+</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Action Buttons - Desktop */}
              <div className="hidden md:block space-y-3">
                <Button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Yes.my Device Eligibility',
                        text: `Credit Score: ${demoScore}. ${eligibleCount} devices eligible!`,
                        url: window.location.href,
                      });
                    } else {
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
            </div>

            {/* Main Content Area */}
            <div className="md:col-span-2 space-y-6">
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
                        Use the Demo Controls to test different credit score scenarios.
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
                      <h2 className="text-xl md:text-2xl font-bold text-[#1A1E47]">Eligible Devices</h2>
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
                    }}
                  />
                </div>
              )}

              {/* Action Buttons - Mobile */}
              <div className="md:hidden space-y-3 pt-4">
                <Button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Yes.my Device Eligibility',
                        text: `Credit Score: ${demoScore}. ${eligibleCount} devices eligible!`,
                        url: window.location.href,
                      });
                    } else {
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
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-gray-400 pt-8">
            Powered by Yes.my eKYC • Verification ID: {sessionId.slice(0, 8)}
          </p>
        </div>
      </main>
    </div>
  );
}
