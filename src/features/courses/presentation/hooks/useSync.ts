import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { database } from '../../../../core/db/database';
import { runSync } from '../../../../core/sync/SyncService';

export function formatLastSynced(timestamp: number | null): string {
  if (!timestamp) {
    return 'Never';
  }

  const diffMs = Date.now() - timestamp;
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return 'Just now';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hr ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

export function useSync(): {
  refetch: () => Promise<unknown>;
  isSyncing: boolean;
  isError: boolean;
  error: Error | null;
  lastSynced: number | null;
  dataUpdatedAt: number;
} {
  const query = useQuery({
    queryKey: ['courses', 'sync'],
    queryFn: async () => {
      await runSync(database);
      return Date.now();
    },
    staleTime: 0,
    retry: 2,
  });

  const lastSynced = useMemo(() => {
    if (query.dataUpdatedAt > 0) {
      return query.dataUpdatedAt;
    }
    return query.data ?? null;
  }, [query.data, query.dataUpdatedAt]);

  return {
    refetch: query.refetch,
    isSyncing: query.isFetching,
    isError: query.isError,
    error: query.error,
    lastSynced,
    dataUpdatedAt: query.dataUpdatedAt,
  };
}
