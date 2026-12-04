import type { QueryClient } from "@tanstack/react-query";

export function clearSessionCacheOnIdentityChange(queryClient: QueryClient) {
  void queryClient.cancelQueries();
  queryClient.clear();
}

