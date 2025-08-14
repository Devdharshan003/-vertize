
"use client";

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import type { User } from 'firebase/auth';

type Role = 'advertiser' | 'publisher' | null;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [name, setName] = useState<string>("User");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        const displayName = currentUser.displayName ?? '';
        const parts = displayName.split('__');
        if (parts.length > 1) {
          const rolePart = parts[parts.length - 1];
          setRole(rolePart as Role);
          setName(parts[0]);
        } else {
          setName(displayName || "User");
          setRole(null);
        }
      } else {
        setUser(null);
        setRole(null);
        setName("User");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { user, role, name, loading };
}
