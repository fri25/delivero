import { create } from 'zustand';

/** Open state of the welcome guide (GuideBienvenue), so any screen can reopen it. */
interface GuideState {
  ouvert: boolean;
  ouvrir: () => void;
  fermer: () => void;
}

export const useGuideStore = create<GuideState>()((set) => ({
  ouvert: false,
  ouvrir: () => set({ ouvert: true }),
  fermer: () => set({ ouvert: false }),
}));
