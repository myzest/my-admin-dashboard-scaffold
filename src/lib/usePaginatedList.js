import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';

export default function usePaginatedList(endpoint, filters = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = new URLSearchParams({ page, pageSize, ...filters });
  const { mutate } = useSWRConfig();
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

  function refresh() {
    // Revalidate all pages without clearing rows or tying the form lock to the next GET.
    return mutate((key) => typeof key === 'string' && key.startsWith(`${endpoint}?`), undefined, {
      populateCache: false,
    });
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
