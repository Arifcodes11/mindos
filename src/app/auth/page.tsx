import React, { Suspense } from 'react';
import AuthClient from './AuthClient';

export const dynamic = 'force-dynamic';

export default function AuthPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthClient />
    </Suspense>
  );
}
