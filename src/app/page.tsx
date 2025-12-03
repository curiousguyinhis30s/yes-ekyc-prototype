'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';

// Fixed demo session ID for consistent testing
const DEMO_SESSION_ID = 'demo-ekyc-2024';

export default function HomePage() {
  const router = useRouter();
  const [dealerName, setDealerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Create demo session on mount
  useEffect(() => {
    createDemoSession();
  }, []);

  const createDemoSession = async () => {
    try {
      await fetch('/api/ekyc/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealerId: 'demo-dealer',
          dealerName: 'Demo Dealer',
          sessionId: DEMO_SESSION_ID,
        }),
      });
    } catch (error) {
      console.error('Error creating demo session:', error);
    }
  };

  const handleGenerateLink = async () => {
    setIsLoading(true);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Create the session via API
    try {
      const response = await fetch('/api/ekyc/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealerId: 'demo-dealer',
          dealerName: dealerName || 'Demo Dealer',
          customerPhone,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setSessionId(result.data.session.id);
        // Show fake production URL for demo
        setGeneratedLink(`https://ekyc.yes.my/verify/${result.data.session.id}`);
      }
    } catch (error) {
      console.error('Error generating link:', error);
    }

    setIsLoading(false);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openEKYCFlow = () => {
    // Navigate to actual eKYC page
    router.push(`/ekyc/${sessionId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Hero Section */}
          <div className="text-center py-8">
            <h1 className="text-3xl font-bold text-[#1A1E47] mb-3">
              Dealer eKYC Portal
            </h1>
            <p className="text-gray-600">
              Generate eKYC links for customers and see all eligible devices instantly
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="text-center">
              <div className="text-3xl font-bold text-[#FF0084]">1</div>
              <div className="text-sm text-gray-500">eKYC Check</div>
            </Card>
            <Card className="text-center">
              <div className="text-3xl font-bold text-[#FF0084]">14+</div>
              <div className="text-sm text-gray-500">Devices Available</div>
            </Card>
          </div>

          {/* Generate Link Card */}
          <Card variant="elevated" className="space-y-4">
            <h2 className="text-xl font-semibold text-[#1A1E47]">
              Generate Customer Link
            </h2>

            <Input
              label="Your Name (Dealer)"
              placeholder="Enter your name"
              value={dealerName}
              onChange={(e) => setDealerName(e.target.value)}
            />

            <Input
              label="Customer Phone (Optional)"
              placeholder="+60 12-345 6789"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              helperText="We'll send SMS notification when verified"
            />

            <Button
              onClick={handleGenerateLink}
              isLoading={isLoading}
              fullWidth
              size="lg"
            >
              Generate eKYC Link
            </Button>
          </Card>

          {/* Generated Link */}
          {generatedLink && (
            <Card variant="outlined" className="space-y-3 animate-slide-up">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold text-[#1A1E47]">Link Generated!</span>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 break-all text-sm text-gray-600 font-mono">
                {generatedLink}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  fullWidth
                >
                  {copied ? 'Copied!' : 'Copy Link'}
                </Button>
                <Button onClick={openEKYCFlow} variant="secondary" fullWidth>
                  Open Link
                </Button>
              </div>

              <p className="text-xs text-gray-400 text-center">
                Share this link with your customer via WhatsApp or SMS
              </p>
            </Card>
          )}

          {/* How It Works */}
          <Card className="space-y-4">
            <h3 className="font-semibold text-[#1A1E47]">How It Works</h3>
            <div className="space-y-3">
              {[
                { step: 1, title: 'Generate Link', desc: 'Create a unique eKYC link for your customer' },
                { step: 2, title: 'Customer Verifies', desc: 'Customer scans MyKad and takes a selfie' },
                { step: 3, title: 'Credit Check', desc: 'CTOS check determines credit score' },
                { step: 4, title: 'View Devices', desc: 'See ALL eligible devices at once!' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF0084]/10 text-[#FF0084] flex items-center justify-center font-bold text-sm shrink-0">
                    {step}
                  </div>
                  <div>
                    <div className="font-medium text-[#1A1E47]">{title}</div>
                    <div className="text-sm text-gray-500">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Demo Mode Link */}
          <div className="text-center space-y-2">
            <Button
              onClick={() => router.push('/dealer')}
              variant="ghost"
              size="sm"
            >
              Go to Dealer Dashboard →
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
