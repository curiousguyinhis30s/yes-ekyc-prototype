'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';
import Input from '@/components/ui/Input';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default function MyKadPage({ params }: PageProps) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [icNumber, setIcNumber] = useState('');
  const [error, setError] = useState('');
  const [captureMode, setCaptureMode] = useState<'camera' | 'manual'>('manual');

  const formatIC = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');

    // Format as XXXXXX-XX-XXXX
    if (digits.length <= 6) return digits;
    if (digits.length <= 8) return `${digits.slice(0, 6)}-${digits.slice(6)}`;
    return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 12)}`;
  };

  const handleICChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatIC(e.target.value);
    setIcNumber(formatted);
    setError('');
  };

  const validateIC = () => {
    const cleanIC = icNumber.replace(/-/g, '');
    if (cleanIC.length !== 12) {
      setError('Please enter a valid 12-digit IC number');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (!validateIC()) return;

    // Store IC in sessionStorage for the verification step
    sessionStorage.setItem(`ekyc-${sessionId}-ic`, icNumber);
    router.push(`/ekyc/${sessionId}/selfie`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-gray-50">
      <Header showBackButton title="MyKad Verification" />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Step 2 of 3</span>
              <span className="text-[#FF0084] font-medium">MyKad</span>
            </div>
            <Progress value={40} />
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setCaptureMode('camera')}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                captureMode === 'camera'
                  ? 'bg-[#FF0084] text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              📸 Scan MyKad
            </button>
            <button
              onClick={() => setCaptureMode('manual')}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                captureMode === 'manual'
                  ? 'bg-[#FF0084] text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              ⌨️ Enter Manually
            </button>
          </div>

          {captureMode === 'camera' ? (
            /* Camera Capture Mode */
            <Card variant="elevated" className="space-y-4">
              <div className="aspect-[4/3] bg-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden">
                {/* Simulated camera viewfinder */}
                <div className="absolute inset-4 border-2 border-white/50 rounded-lg">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#FF0084] rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#FF0084] rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#FF0084] rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#FF0084] rounded-br-lg" />
                </div>
                <div className="text-white text-center z-10">
                  <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-sm opacity-75">Position your MyKad within the frame</p>
                </div>
              </div>

              <p className="text-sm text-gray-500 text-center">
                For demo purposes, please use manual entry mode
              </p>

              <Button
                onClick={() => setCaptureMode('manual')}
                variant="outline"
                fullWidth
              >
                Switch to Manual Entry
              </Button>
            </Card>
          ) : (
            /* Manual Entry Mode */
            <Card variant="elevated" className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#FF0084]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🪪</span>
                </div>
                <h2 className="text-xl font-bold text-[#1A1E47]">Enter Your IC Number</h2>
                <p className="text-sm text-gray-500 mt-1">
                  12-digit number on your MyKad
                </p>
              </div>

              <Input
                label="IC Number"
                placeholder="XXXXXX-XX-XXXX"
                value={icNumber}
                onChange={handleICChange}
                error={error}
                helperText="Example: 901215-14-5678"
                className="text-center text-xl tracking-wider"
                maxLength={14}
              />

              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-700">
                    <p className="font-medium">Demo Mode</p>
                    <p className="mt-1 text-blue-600">
                      Use any valid format IC. Your credit score will be generated based on the IC pattern.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={icNumber.replace(/-/g, '').length !== 12}
            fullWidth
            size="lg"
          >
            Continue to Selfie
          </Button>
        </div>
      </main>
    </div>
  );
}
