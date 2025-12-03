'use client';

import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-[#1A1E47] text-white py-6 md:py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center mb-2">
          <Image
            src="/yes-logo.png"
            alt="Yes.my"
            width={60}
            height={24}
            className="h-6 w-auto brightness-0 invert"
          />
        </div>
        <p className="text-sm text-gray-400">
          Malaysia&apos;s fastest growing digital telco
        </p>
        <p className="text-xs text-gray-500 mt-2">
          &copy; {new Date().getFullYear()} YTL Communications. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
