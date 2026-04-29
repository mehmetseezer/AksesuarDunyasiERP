'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/axios';

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T, S = any> {
  data: T[];
  meta: PaginatedMeta;
  stats?: S;
}

interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
}

export function usePagination<T, S = any>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {},
  options: UsePaginationOptions = {},
) {
  const { initialPage = 1, initialLimit = 10 } = options;

  const [limitState, setLimitState] = useState(initialLimit);
  const [data, setData] = useState<T[]>([]);
  const [meta, setMeta] = useState<PaginatedMeta>({
    total: 0,
    page: initialPage,
    limit: limitState,
    totalPages: 0,
  });
  const [page, setPage] = useState(initialPage);
  
  // Serialize params for change detection
  const paramsKey = JSON.stringify(params);
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<S | null>(null);

  // Reset to page 1 when params change (using render-time state adjustment to avoid extra effects)
  if (paramsKey !== prevParamsKey) {
    setPage(1);
    setPrevParamsKey(paramsKey);
  }

  const fetchData = useCallback(
    async (targetPage: number, currentParams: Record<string, string | number | undefined>, targetLimit: number = limitState) => {
      setIsLoading(true);
      setError(null);
      try {
        const queryParams = new URLSearchParams({
          page: String(targetPage),
          limit: String(targetLimit),
          ...Object.fromEntries(
            Object.entries(currentParams)
              .filter(([, v]) => v !== undefined && v !== '')
              .map(([k, v]) => [k, String(v)]),
          ),
        });

        const { data: response } = await api.get<PaginatedResponse<T, S>>(
          `${endpoint}?${queryParams}`,
        );
        setData(response.data);
        setMeta(response.meta);
        if (response.stats) setStats(response.stats);
      } catch (err: unknown) {
        const errorMsg = err as { response?: { data?: { message?: string } }; message?: string };
        const message =
          errorMsg?.response?.data?.message ||
          errorMsg?.message ||
          'Veri yüklenirken bir hata oluştu.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [endpoint, limitState],
  );

  // Refetch when page, paramsKey, limit, or fetchData change
  useEffect(() => {
    fetchData(page, params, limitState);
  }, [page, paramsKey, limitState, fetchData]);

  const goToPage = useCallback(
    (newPage: number) => {
      if (newPage < 1 || newPage > meta.totalPages) return;
      setPage(newPage);
    },
    [meta.totalPages],
  );

  const refetch = useCallback(() => {
    fetchData(page, params, limitState);
  }, [fetchData, page, params, limitState]);

  const reset = useCallback(() => {
    setPage(initialPage);
    setLimitState(initialLimit);
    fetchData(initialPage, params, initialLimit);
  }, [fetchData, initialPage, initialLimit, params]);

  const changeLimit = useCallback((newLimit: number) => {
    setLimitState(newLimit);
    setPage(1);
    fetchData(1, params, newLimit);
  }, [fetchData, params]);

  return {
    data,
    meta,
    page,
    limit: limitState,
    isLoading,
    error,
    goToPage,
    changeLimit,
    refetch,
    reset,
    stats,
    hasNextPage: page < meta.totalPages,
    hasPrevPage: page > 1,
  };
}
