type PaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav className="pagination" aria-label="Сторінки результатів">
      <button className="button button--secondary" type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        Попередня
      </button>
      <span className="pagination__current">Сторінка {page} з {pageCount}</span>
      <button className="button button--secondary" type="button" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}>
        Наступна
      </button>
    </nav>
  )
}
