import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export type HistoryItem = {
  id: string;
  originalUrl: string;
  resultUrl: string;
  fileName: string;
  createdAt: string;
};

const LEGACY_LOCAL_KEY = "snapcut_history";

const userLocalKey = (userId: string) => `snapcut_history_${userId}`;

/** Remove all history keys from localStorage (legacy + per-user) */
export const clearAllLocalHistory = () => {
  try {
    localStorage.removeItem(LEGACY_LOCAL_KEY);
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("snapcut_history_")) keysToRemove.push(key);
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
};

export const getLocalHistory = (userId?: string): HistoryItem[] => {
  if (!userId) return [];
  try {
    const data = localStorage.getItem(userLocalKey(userId));
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addLocalHistory = (item: HistoryItem, userId: string) => {
  try {
    const current = getLocalHistory(userId);
    localStorage.setItem(userLocalKey(userId), JSON.stringify([item, ...current]));
  } catch (e) {
    console.error("Failed to save to local storage", e);
  }
};

export const clearLocalHistory = (userId?: string) => {
  if (userId) {
    localStorage.removeItem(userLocalKey(userId));
  }
  localStorage.removeItem(LEGACY_LOCAL_KEY);
};

type BackendHistoryRow = {
  _id: string;
  originalUrl?: string;
  processedUrl?: string;
  fileName?: string;
  createdAt: string;
};

function mapBackendItem(item: BackendHistoryRow): HistoryItem {
  return {
    id: item._id,
    originalUrl: item.originalUrl ?? "",
    resultUrl: item.processedUrl ?? "",
    fileName: item.fileName ?? "upload.png",
    createdAt: item.createdAt,
  };
}

export function useHistory() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const historyQuery = useQuery({
    queryKey: queryKeys.history(userId),
    enabled: !!userId,
    queryFn: async (): Promise<HistoryItem[]> => {
      const data = await api.get<{ history?: BackendHistoryRow[] }>("/api/upload/history");
      return (data?.history ?? []).map(mapBackendItem);
    },
    staleTime: 30_000,
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      clearLocalHistory(userId);
      await api.delete("/api/upload/history");
    },
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.history(userId), []);
      queryClient.invalidateQueries({ queryKey: queryKeys.history(userId) });
    },
  });

  return {
    history: historyQuery.data ?? [],
    isLoading: historyQuery.isLoading,
    isError: historyQuery.isError,
    error: historyQuery.error,
    refetch: historyQuery.refetch,
    clearHistory: clearMutation.mutate,
    isClearing: clearMutation.isPending,
  };
}
