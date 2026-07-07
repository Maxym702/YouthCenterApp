import { useState } from 'react';

export function usePagination(initialLimit = 20) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(1);

  function goToNext() {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }

  function goToPrevious() {
    setPage((prev) => Math.max(prev - 1, 1));
  }

  return { page, limit, totalPages, setPage, setLimit, setTotalPages, goToNext, goToPrevious };
}
