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

  // Quick demo - go directly to result page
  const openDemoResult = () => {
    router.push(`/ekyc/${DEMO_SESSION_ID}/result`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 pt-20 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center py-8 md:py-12">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1E47] mb-3">
              Dealer eKYC Portal
            </h1>
            <p className="text-gray-600 md:text-lg max-w-2xl mx-auto">
              Generate eKYC links for customers and see all eligible devices instantly.
              One verification, all devices visible!
            </p>
          </div>

          {/* Desktop: Three column layout */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Column 1 - Stats & Quick Actions */}
            <div className="space-y-6 order-2 lg:order-1">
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

              {/* How It Works */}
              <Card className="space-y-4">
                <h3 className="font-semibold text-[#1A1E47] uppercase tracking-wide text-sm">How It Works</h3>
                <div className="space-y-3">
                  {[
                    { step: 1, title: 'Generate Link', desc: 'Create unique eKYC link' },
                    { step: 2, title: 'Customer Verifies', desc: 'MyKad scan + selfie' },
                    { step: 3, title: 'Credit Check', desc: 'CTOS determines score' },
                    { step: 4, title: 'View Devices', desc: 'See ALL eligible devices!' },
                  ].map(({ step, title, desc }) => (
                    <div key={step} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#FF0084]/10 text-[#FF0084] flex items-center justify-center font-bold text-sm shrink-0">
                        {step}
                      </div>
                      <div>
                        <div className="font-medium text-[#1A1E47] text-sm">{title}</div>
                        <div className="text-xs text-gray-500">{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Quick Demo Button */}
              <Card variant="elevated" className="bg-gradient-to-br from-[#1A1E47] to-[#2F3BF5] text-white">
                <div className="text-center space-y-3">
                  <h3 className="font-bold uppercase tracking-wide text-sm">Quick Demo</h3>
                  <p className="text-white/70 text-xs">
                    Skip verification and see the result page with sample data
                  </p>
                  <Button
                    onClick={openDemoResult}
                    variant="primary"
                    fullWidth
                  >
                    View Demo Results
                  </Button>
                </div>
              </Card>
            </div>

            {/* Column 2 - Generate Link Form */}
            <div className="space-y-6 order-1 lg:order-2">
              {/* Generate Link Card */}
              <Card variant="elevated" className="space-y-4">
                <h2 className="text-xl font-bold text-[#1A1E47]">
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
                <Card variant="outlined" className="space-y-3 animate-slide-up border-2 border-green-200 bg-green-50/50">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-bold text-green-700 uppercase tracking-wide text-sm">Link Generated!</span>
                  </div>

                  <div className="bg-white rounded-lg p-3 break-all text-sm text-gray-600 font-mono border">
                    {generatedLink}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={copyToClipboard}
                      variant="outline"
                      fullWidth
                    >
                      {copied ? 'Copied!' : 'Copy Link'}
                    </Button>
                    <Button onClick={openEKYCFlow} variant="gradient" fullWidth>
                      Open Link
                    </Button>
                  </div>

                  <p className="text-xs text-gray-400 text-center">
                    Share via WhatsApp or SMS
                  </p>
                </Card>
              )}
            </div>

            {/* Column 3 - Additional Info (Desktop only) */}
            <div className="hidden lg:block space-y-6 order-3">
              {/* Benefits */}
              <Card className="space-y-4">
                <h3 className="font-semibold text-[#1A1E47] uppercase tracking-wide text-sm">Benefits</h3>
                <div className="space-y-3">
                  {[
                    { icon: '⚡', title: 'Faster Sales', desc: 'No more multiple eKYC checks' },
                    { icon: '📱', title: 'All Devices', desc: 'Show every eligible option at once' },
                    { icon: '✅', title: 'Accurate', desc: 'Real-time CTOS credit scoring' },
                    { icon: '🔒', title: 'Secure', desc: 'Bank-grade encryption' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} className="flex items-start gap-3">
                      <span className="text-xl">{icon}</span>
                      <div>
                        <div className="font-medium text-[#1A1E47] text-sm">{title}</div>
                        <div className="text-xs text-gray-500">{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Credit Tiers Preview */}
              <Card className="space-y-3">
                <h3 className="font-semibold text-[#1A1E47] uppercase tracking-wide text-sm">Credit Tiers</h3>
                <div className="space-y-2">
                  {[
                    { name: 'Flagship', color: '#8B5CF6', devices: 'iPhone 15 Pro, S24 Ultra' },
                    { name: 'Premium', color: '#3B82F6', devices: 'iPhone 15, Pixel 8 Pro' },
                    { name: 'Mid-Range', color: '#10B981', devices: 'iPhone SE, Galaxy A54' },
                    { name: 'Budget', color: '#F59E0B', devices: 'Galaxy A14, Redmi Note' },
                  ].map(({ name, color, devices }) => (
                    <div key={name} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-[#1A1E47] text-sm">{name}</div>
                        <div className="text-[10px] text-gray-500 truncate">{devices}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Mobile: Demo Link */}
          <div className="md:hidden text-center pt-6">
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
