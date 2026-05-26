/** User-scoped TanStack Query keys — always include userId for authenticated data */
export const queryKeys = {
  history: (userId?: string | null) => ["history", userId] as const,
  profile: (userId?: string | null) => ["profile", userId] as const,
  credits: (userId?: string | null) => ["credits", userId] as const,
  subscription: (userId?: string | null) => ["subscription", userId] as const,
  payments: (userId?: string | null) => ["payments", userId] as const,
  dashboardStats: (userId?: string | null) => ["dashboardStats", userId] as const,
  uploadsRecent: (userId?: string | null) => ["uploads", "recent", userId] as const,
  adminPayments: ["admin-payments"] as const,
};
