'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingScreen } from '@/components/loading-screen';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Always redirect to login page first
    router.push('/login');
  }, [router]);

  return <LoadingScreen />;
}
