'use client';

import { useEffect, useState } from 'react';

interface ProcessingScreenProps {
  onComplete: () => void;
}

const steps = [
  { id: 1, text: 'Verifying MyKad...', duration: 1500 },
  { id: 2, text: 'Matching selfie...', duration: 1500 },
  { id: 3, text: 'Running CTOS check...', duration: 2000 },
  { id: 4, text: 'Calculating eligibility...', duration: 1000 },
];

export default function ProcessingScreen({ onComplete }: ProcessingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const totalDuration = steps.reduce((sum, step) => sum + step.duration, 0);
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += 100;
      setProgress((elapsed / totalDuration) * 100);

      // Calculate which step we're on
      let stepTime = 0;
      for (let i = 0; i < steps.length; i++) {
        stepTime += steps[i].duration;
        if (elapsed < stepTime) {
          setCurrentStep(i);
          break;
        }
        if (i === steps.length - 1) {
          setCurrentStep(steps.length);
        }
      }

      if (elapsed >= totalDuration) {
        clearInterval(interval);
        setTimeout(onComplete, 500);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-br from-[#1A1E47] via-[#2F3BF5] to-[#1A1E47]">
      {/* Animated Logo Circle */}
      <div className="mb-10 relative">
        {/* Outer pulsing ring */}
        <div className="absolute inset-0 w-32 h-32 rounded-full bg-[#FF0084]/20 animate-ping" style={{ animationDuration: '2s' }} />

        {/* Main circle */}
        <div className="relative w-32 h-32 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border-4 border-[#FF0084]/50">
          <div className="text-center">
            <svg
              className="w-12 h-12 text-[#FF0084] animate-spin mx-auto"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Title */}
      <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">Verifying</h2>
      <p className="text-white/60 text-sm mb-8">Please wait while we process your verification</p>

      {/* Progress Steps */}
      <div className="w-full max-w-xs space-y-4 bg-white/10 backdrop-blur rounded-2xl p-5">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`flex items-center gap-3 transition-all duration-300 ${
              index < currentStep
                ? 'opacity-100'
                : index === currentStep
                ? 'opacity-100'
                : 'opacity-40'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                index < currentStep
                  ? 'bg-green-500'
                  : index === currentStep
                  ? 'bg-[#FF0084]'
                  : 'bg-white/20'
              }`}
            >
              {index < currentStep ? (
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : index === currentStep ? (
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
              ) : (
                <div className="w-2 h-2 bg-white/50 rounded-full" />
              )}
            </div>
            <span
              className={`text-sm font-semibold uppercase tracking-wide ${
                index <= currentStep ? 'text-white' : 'text-white/50'
              }`}
            >
              {step.text}
            </span>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-xs mt-6">
        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF0084] to-[#FF6B6B] rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-center text-sm text-white/80 mt-3 font-semibold">
          {Math.round(progress)}% complete
        </p>
      </div>

      {/* Security Note */}
      <div className="mt-10 flex items-center gap-2 text-white/50 text-xs uppercase tracking-wide">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
            clipRule="evenodd"
          />
        </svg>
        Secured by Yes.my
      </div>
    </div>
  );
}
