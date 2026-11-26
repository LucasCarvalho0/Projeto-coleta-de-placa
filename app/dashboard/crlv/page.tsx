'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CrlvPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/collector');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 font-mono text-sm">
      Redirecionando para o coletor de código de barras...
    </div>
  );
}
