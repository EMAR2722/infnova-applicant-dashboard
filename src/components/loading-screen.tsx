'use client';

import { Logo } from './logo';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] animate-fade-in">
      {/* Logo with pulse animation */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-orange-500/20 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
        <div className="relative animate-[scale_2s_ease-in-out_infinite]">
          <Logo className="w-48 h-auto" />
        </div>
      </div>

      {/* Text */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-[#0F172A]">Applicant Desk</h1>
        <p className="text-sm text-gray-500 animate-pulse">Loading...</p>
      </div>
    </div>
  );
}
