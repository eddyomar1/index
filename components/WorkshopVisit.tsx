import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from 'react';

export type TowerState = { index: number; lit: boolean; off: string[] };
type Visit = {
  tower?: TowerState;
  id: string;
  pan: number;
  landmark: 'lake' | 'cabin' | null;
  fraction: number;
  porchLit: boolean;
  interiorLit: boolean;
};
const WorkshopVisit = createContext<{
  visit: Visit | null;
  saveVisit: (visit: Visit) => void;
  pendingReturnRef: RefObject<boolean>;
} | null>(null);

export function WorkshopVisitProvider({ children }: { children: ReactNode }) {
  const [visit, saveVisit] = useState<Visit | null>(null);
  const pendingReturnRef = useRef(false);
  return (
    <WorkshopVisit.Provider value={{ visit, saveVisit, pendingReturnRef }}>
      {children}
    </WorkshopVisit.Provider>
  );
}

export function useWorkshopVisit() {
  const context = useContext(WorkshopVisit);
  if (!context) throw new Error('Missing WorkshopVisitProvider');
  return context;
}
