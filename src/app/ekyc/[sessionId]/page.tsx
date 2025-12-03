'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';
import { EKYCSession } from '@/types';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default function EKYCPage({ params }: PageProps) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<EKYCSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSession();
  }, [sessionId]);

  const fetchSession = async () => {
    try {
      const response = await fetch(`/api/ekyc/${sessionId}`);
      const result = await response.json();

      if (result.success) {
        setSession(result.data);

        // If already verified, go to results
        if (result.data.status === 'verified') {
          router.push(`/ekyc/${sessionId}/result`);
        }
      } else {
        setError(result.error || 'Session not found');
      }
    } catch (err) {
      setError('Failed to load session');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#FF0084] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header showBackButton />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="text-center max-w-sm">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[#1A1E47] mb-2">Session Error</h2>
            <p className="text-gray-500 mb-4">{error}</p>
            <Button onClick={() => router.push('/')} variant="outline">
              Go Back
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-gray-50">
      <Header showBackButton title="eKYC Verification" />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-xl mx-auto space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Step 1 of 3</span>
              <span className="text-[#FF0084] font-medium">Welcome</span>
            </div>
            <Progress value={10} />
          </div>

          {/* Welcome Card */}
          <Card variant="elevated" className="text-center space-y-6 py-8">
            <div className="w-20 h-20 bg-[#FF0084]/10 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-10 h-10 text-[#FF0084]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#1A1E47] mb-2">
                Identity Verification
              </h1>
              <p className="text-gray-500">
                Complete a quick verification to see all devices eligible for your credit profile
              </p>
            </div>

            {session?.dealerName && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500">Referred by</p>
                <p className="font-semibold text-[#1A1E47]">{session.dealerName}</p>
              </div>
            )}
          </Card>

          {/* What You'll Need */}
          <Card className="space-y-4">
            <h3 className="font-semibold text-[#1A1E47]">What You&apos;ll Need</h3>
            <div className="space-y-3">
              {[
                { icon: '🪪', title: 'MyKad', desc: 'Your Malaysian IC for verification' },
                { icon: '📸', title: 'Camera Access', desc: 'For selfie verification' },
                { icon: '⏱️', title: '2 Minutes', desc: 'Quick and easy process' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="flex items-center gap-3">
                  <div className="text-2xl">{icon}</div>
                  <div>
                    <div className="font-medium text-[#1A1E47]">{title}</div>
                    <div className="text-sm text-gray-500">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Start Button */}
          <Button
            onClick={() => router.push(`/ekyc/${sessionId}/mykad`)}
            fullWidth
            size="lg"
          >
            Start Verification
          </Button>

          {/* Privacy Note */}
          <p className="text-xs text-gray-400 text-center">
            By continuing, you agree to our Privacy Policy. Your data is encrypted and secure.
          </p>
        </div>
      </main>
    </div>
  );
}
