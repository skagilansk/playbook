/**
 * useGamePlanStore.js — Zustand store for Game Plans
 *
 * Handles local state for generated + saved game plans.
 * The actual AI generation call goes through the server API.
 */
import { create } from 'zustand';

const useGamePlanStore = create((set, get) => ({
  // ── State ─────────────────────────────────────────────────────────────────
  plans:          [],       // loaded from DB
  generatedPlans: [],       // freshly AI-generated batch (not yet saved)
  activePlan:     null,     // currently selected plan ID

  // UI states
  isGenerating:   false,
  isSaving:       false,
  isLoading:      false,
  error:          null,

  // Generation form state
  opponent:       '',
  matchDate:      '',
  venue:          '',
  competition:    '',
  opponentStyle:  '',
  planCount:      3,

  // ── Actions ───────────────────────────────────────────────────────────────
  setOpponent:      (v) => set({ opponent: v }),
  setMatchDate:     (v) => set({ matchDate: v }),
  setVenue:         (v) => set({ venue: v }),
  setCompetition:   (v) => set({ competition: v }),
  setOpponentStyle: (v) => set({ opponentStyle: v }),
  setPlanCount:     (v) => set({ planCount: v }),

  setPlans:         (plans) => set({ plans }),
  setGeneratedPlans:(plans) => set({ generatedPlans: plans }),
  setActivePlan:    (id)    => set({ activePlan: id }),
  setError:         (err)   => set({ error: err }),

  setIsGenerating:  (v) => set({ isGenerating: v, error: v ? null : get().error }),
  setIsSaving:      (v) => set({ isSaving: v }),
  setIsLoading:     (v) => set({ isLoading: v }),

  clearGenerated: () => set({ generatedPlans: [] }),

  // Remove a plan from local state
  removePlan: (id) => set((s) => ({
    plans: s.plans.filter(p => (p._id || p.id) !== id),
    generatedPlans: s.generatedPlans.filter(p => (p._id || p.id) !== id),
  })),

  // Move a generated plan into the saved list
  markSaved: (plan) => set((s) => ({
    plans: [plan, ...s.plans.filter(p => (p._id || p.id) !== (plan._id || plan.id))],
  })),

  // Activate a plan (set isActive flag in local state too)
  activateLocal: (id) => set((s) => ({
    plans: s.plans.map(p => ({ ...p, isActive: (p._id || p.id) === id })),
    activePlan: id,
  })),
}));

export default useGamePlanStore;
