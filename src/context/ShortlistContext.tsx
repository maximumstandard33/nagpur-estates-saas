import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { getStoredShortlistIds, saveStoredShortlistIds } from '@/services/demo-storage';

const MAX_SHORTLIST = 3;

type ShortlistContextValue = {
  ids: string[];
  toggle: (id: string) => { added: boolean; limitReached?: boolean };
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
};

const ShortlistContext = createContext<ShortlistContextValue | null>(null);

export function ShortlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => getStoredShortlistIds());

  const toggle = useCallback((id: string) => {
    let result: { added: boolean; limitReached?: boolean } = { added: false };
    setIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        saveStoredShortlistIds(next);
        result = { added: false };
        return next;
      }
      if (prev.length >= MAX_SHORTLIST) {
        result = { added: false, limitReached: true };
        return prev;
      }
      const next = [...prev, id];
      saveStoredShortlistIds(next);
      result = { added: true };
      return next;
    });
    return result;
  }, []);

  const remove = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.filter((item) => item !== id);
      saveStoredShortlistIds(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setIds([]);
    saveStoredShortlistIds([]);
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  return (
    <ShortlistContext.Provider value={{ ids, toggle, remove, clear, has }}>
      {children}
    </ShortlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShortlist(): ShortlistContextValue {
  const ctx = useContext(ShortlistContext);
  if (!ctx) throw new Error('useShortlist must be used inside ShortlistProvider');
  return ctx;
}
