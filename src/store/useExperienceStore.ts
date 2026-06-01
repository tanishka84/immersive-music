import { create } from "zustand";

interface ExperienceStore {
  performanceMode: boolean;

  togglePerformanceMode: () => void;
}

export const useExperienceStore =
  create<ExperienceStore>((set) => ({
    performanceMode: false,

    togglePerformanceMode: () =>
      set((state) => ({
        performanceMode:
          !state.performanceMode,
      })),
  }));