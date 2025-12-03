'use client';

import Link from 'next/link';
import Image from 'next/image';

interface HeaderProps {
  showBackButton?: boolean;
  title?: string;
}

export default function Header({ showBackButton = false, title }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
        {showBackButton ? (
          <Link href="/" className="p-2 -ml-2 text-[#1A1E47] hover:text-[#FF0084] transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        ) : (
          <div className="w-10" />
        )}

        {title ? (
          <h1 className="text-lg font-semibold text-[#1A1E47]">{title}</h1>
        ) : (
          <Link href="/" className="flex items-center">
            <Image
              src="/yes-logo.png"
              alt="Yes.my"
              width={80}
              height={32}
              className="h-8 w-auto"
              priority
            />
          </Link>
        )}

        <div className="w-10" />
      </div>
    </header>
  );
}
