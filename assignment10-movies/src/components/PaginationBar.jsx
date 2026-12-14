import React from 'react';

const RESULTS_PER_PAGE = 10;

const PaginationBar = ({ currentPage, totalResults, onPageChange, disabled }) => {
  const totalPages = Math.min(100, Math.ceil(totalResults / RESULTS_PER_PAGE));
  if (totalPages <= 1) return null;

  const buildPageNumbers = () => {
    const pages = [];
    const delta = 2;
    const left = Math.max(1, currentPage - delta);
    const right = Math.min(totalPages, currentPage + delta);

    if (left > 1) {
      pages.push(1);
      if (left > 2) pages.push('...');
    }

    for (let i = left; i <= right; i += 1) {
      pages.push(i);
    }

    if (right < totalPages) {
      if (right < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const startItem = (currentPage - 1) * RESULTS_PER_PAGE + 1;
  const endItem = Math.min(totalResults, currentPage * RESULTS_PER_PAGE);

  return (
    <nav className="mv-pagination" aria-label="Search results pagination">
      <div className="mv-page-summary">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
        <strong>{totalResults}</strong> OMDb matches
      </div>

      <div className="mv-page-controls">
        <button
          type="button"
          className="mv-page-btn"
          disabled={disabled || currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          ← Prev
        </button>

        {buildPageNumbers().map((item, idx) =>
          item === '...' ? (
            <span key={`ellipsis-${idx}`} className="mv-page-ellipsis">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`mv-page-btn ${item === currentPage ? 'active' : ''}`}
              disabled={disabled}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="mv-page-btn"
          disabled={disabled || currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next →
        </button>
      </div>
    </nav>
  );
};

export default PaginationBar;
