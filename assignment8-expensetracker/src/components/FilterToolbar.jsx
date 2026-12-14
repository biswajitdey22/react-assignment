import React from 'react';
import { ALL_CATEGORIES } from '../constants';

const FilterToolbar = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedType,
  onTypeChange,
  onResetFilters,
  onExportCsv,
  hasTransactions
}) => {
  const isFiltered =
    searchQuery.trim() !== '' || selectedCategory !== 'ALL' || selectedType !== 'ALL';

  return (
    <div className="et-toolbar">
      <div className="et-search-wrap">
        <input
          type="text"
          className="et-input et-search-input"
          placeholder="Search transactions by title, category, or notes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search transactions"
        />
      </div>

      <div className="et-filter-controls">
        <select
          className="et-select"
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
          aria-label="Filter by transaction type"
        >
          <option value="ALL">All Types</option>
          <option value="expense">Expenses Only</option>
          <option value="income">Income Only</option>
        </select>

        <select
          className="et-select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="ALL">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {isFiltered && (
          <button
            type="button"
            className="et-secondary-btn"
            onClick={onResetFilters}
          >
            Reset Filters
          </button>
        )}

        <button
          type="button"
          className="et-export-btn"
          onClick={onExportCsv}
          disabled={!hasTransactions}
          title={
            hasTransactions
              ? 'Export matching transactions to CSV'
              : 'Record at least one transaction to export CSV'
          }
        >
          Export CSV
        </button>
      </div>
    </div>
  );
};

export default FilterToolbar;
