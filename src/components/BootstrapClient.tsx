'use client';

import { useEffect } from 'react';

export default function BootstrapClient() {
  useEffect(() => {
    // Load Bootstrap bundle JS on client-side so data-bs-* attributes work
    // @ts-expect-error bootstrap bundle has no typescript declaration file
    import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);

  return null;
}
