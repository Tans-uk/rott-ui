import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import type { CoatName } from './coats';

export type { CoatName } from './coats';

type CoatState = { coat: CoatName; setCoat(name: CoatName): void };

const CoatContext = createContext<CoatState | null>(null);

/**
 * The coat the person picked. It lives above RottProvider, which remounts when the coat changes,
 * so the choice survives the remount. Nothing is saved between launches.
 */
export function CoatProvider({ children }: PropsWithChildren) {
  const [coat, setCoat] = useState<CoatName>('Rottweiler');
  const value = useMemo(() => ({ coat, setCoat }), [coat]);

  return <CoatContext.Provider value={value}>{children}</CoatContext.Provider>;
}

export function useCoat(): CoatState {
  const state = useContext(CoatContext);
  if (!state) {
    throw new Error('useCoat needs a CoatProvider above it');
  }

  return state;
}
