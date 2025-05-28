'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';
import { useSession } from '@/hooks/useSession';

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());

  useSession(); // 🧠 Hydrate user session

  return (
    <QueryClientProvider client={client}>
      {children}
    </QueryClientProvider>
  );
}
