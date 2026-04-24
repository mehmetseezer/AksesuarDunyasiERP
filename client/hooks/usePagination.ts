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

export function usePagination<T>(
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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);

  // Serialize params for change detection
  const paramsKey = JSON.stringify(params);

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

        const { data: response } = await api.get<PaginatedResponse<T>>(
          `${endpoint}?${queryParams}`,
        );
        setData(response.data);
        setMeta(response.meta);
        if (response.stats) setStats(response.stats);
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Veri yüklenirken bir hata oluştu.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [endpoint, limitState],
  );

  // Refetch when page or params change; reset to page 1 when params change
  useEffect(() => {
    setPage(1);
    fetchData(1, params, limitState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, fetchData]);

  useEffect(() => {
    fetchData(page, params, limitState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const goToPage = useCallback(
    (newPage: number) => {
      if (newPage < 1 || newPage > meta.totalPages) return;
      setPage(newPage);
    },
    [meta.totalPages],
  );

  const refetch = useCallback(() => {
    fetchData(page, params, limitState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, page, paramsKey, limitState]);

  const reset = useCallback(() => {
    setPage(initialPage);
    setLimitState(initialLimit);
    fetchData(initialPage, params, initialLimit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, initialPage, initialLimit, paramsKey]);

  const changeLimit = useCallback((newLimit: number) => {
    setLimitState(newLimit);
    setPage(1);
    fetchData(1, params, newLimit);
  }, [fetchData, paramsKey, params]);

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
