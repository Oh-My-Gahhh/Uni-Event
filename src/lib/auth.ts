import { createAuthClient } from 'better-auth/react';

// Shared singleton so sign-in/sign-up updates AuthGate's useSession() immediately.
export const auth = createAuthClient();
