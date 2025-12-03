'use client';

import { useState, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default function SelfiePage({ params }: PageProps) {
  const { sessionId } = use(params);
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Camera error:', error);
      // For demo, continue without camera
      setCaptured(true);
    }
  };

  const handleCapture = () => {
    setCaptured(true);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleVerify = async () => {
    setIsVerifying(true);

    // Get IC from session storage
    const icNumber = sessionStorage.getItem(`ekyc-${sessionId}-ic`) || '901215-14-5678';

    try {
      const response = await fetch('/api/ekyc/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          icNumber: icNumber.replace(/-/g, ''),
          selfieVerified: true,
        }),
      });

      const result = await response.json();
      if (result.success) {
        // Navigate to processing/results
        router.push(`/ekyc/${sessionId}/result`);
      } else {
        console.error('Verification failed:', result.error);
        setIsVerifying(false);
      }
    } catch (error) {
      console.error('Error:', error);
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-gray-50">
      <Header showBackButton title="Selfie Verification" />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Step 3 of 3</span>
              <span className="text-[#FF0084] font-medium">Selfie</span>
            </div>
            <Progress value={70} />
          </div>

          {/* Camera/Captured View */}
          <Card variant="elevated" className="space-y-4 overflow-hidden">
            <div className="aspect-[3/4] bg-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden -mx-5 -mt-5">
              {!captured ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Face guide overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-64 border-4 border-white/50 rounded-[100px] flex items-center justify-center">
                      <div className="text-white text-center text-sm opacity-75">
                        Position your face here
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center p-8">
                  <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h3 className="text-white text-lg font-semibold mb-2">Selfie Captured!</h3>
                  <p className="text-gray-400 text-sm">Your photo has been captured successfully</p>
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className="space-y-2 pt-2">
              <h3 className="font-semibold text-[#1A1E47]">Tips for a good selfie:</h3>
              <ul className="text-sm text-gray-500 space-y-1">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Good lighting on your face
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Remove glasses or hats
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Look directly at the camera
                </li>
              </ul>
            </div>
          </Card>

          {/* Action Buttons */}
          {!captured ? (
            <Button onClick={handleCapture} fullWidth size="lg">
              Take Selfie
            </Button>
          ) : (
            <div className="space-y-3">
              <Button
                onClick={handleVerify}
                isLoading={isVerifying}
                fullWidth
                size="lg"
              >
                {isVerifying ? 'Verifying...' : 'Complete Verification'}
              </Button>
              <Button
                onClick={() => {
                  setCaptured(false);
                  startCamera();
                }}
                variant="ghost"
                fullWidth
                disabled={isVerifying}
              >
                Retake Photo
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
