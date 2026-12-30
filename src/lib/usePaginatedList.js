import { useState } from 'react';
import useSWR from 'swr';
import useListCache from './useListCache';

export default function usePaginatedList(endpoint, filters = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = new URLSearchParams({ page, pageSize, ...filters });
  const { refresh } = useListCache(endpoint);
  const { data, error, isLoading, isValidating } = useSWR(`${endpoint}?${query}`, {
    onSuccess: (data) => {
      const lastPage = Math.max(1, Math.ceil(data.pagination.total / pageSize));
      if (page > lastPage) setPage(lastPage);
    },
  });

  function changePage({ current, pageSize: nextPageSize }) {
    setPage(nextPageSize === pageSize ? current : 1);
    setPageSize(nextPageSize);
  }

  const tableProps = {
    rowKey: 'id',
    border: false,
    data: data?.items ?? [],
    loading: isLoading || isValidating,
    pagination: {
      current: page,
      pageSize,
      total: data?.pagination.total ?? 0,
      showTotal: true,
      sizeCanChange: true,
      sizeOptions: [10, 20, 50],
    },
    onChange: changePage,
  };

  return { data, error, isLoading, isValidating, setPage, refresh, tableProps };
}
