import { useEffect } from 'react';
import { useUserStore } from '@/store/userStore';
import axios from '@/lib/axios';

export function useSession() {
  const setUser = useUserStore((s) => s.setUser);

  useEffect(() => {
    async function fetchSession() {
      try {
        const { data } = await axios.get('/auth/session');
        setUser(data.user);
      } catch {
        setUser(null);
      }
    }

    fetchSession();
  }, [setUser]);
}
