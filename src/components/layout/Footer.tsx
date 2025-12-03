'use client';

export default function Footer() {
  return (
    <footer className="bg-[#1A1E47] text-white py-6 mt-auto">
      <div className="max-w-md mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-1 mb-2">
          <span className="text-lg font-bold text-[#FF0084]">Yes</span>
          <span className="text-lg font-bold text-white">.my</span>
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
