import React from 'react';
import { formatCurrency } from '../utils/csvExport';

const TransactionList = ({
  transactions,
  totalCount,
  onEdit,
  onDelete
}) => {
  if (totalCount === 0) {
    return (
      <div className="et-empty-state">
        <div className="et-empty-badge">Ledger Empty</div>
        <h3>No transactions recorded yet</h3>
        <p>
          Use the form on the left to add your real expenses and income. All data is
          automatically saved in your browser via <code>localStorage</code>.
        </p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="et-empty-state">
        <div className="et-empty-badge">No Matches</div>
        <h3>No transactions match your current filters</h3>
        <p>Try clearing the search query or adjusting the selected category and month.</p>
      </div>
    );
  }

  return (
    <div className="et-table-wrapper">
      <table className="et-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Details</th>
            <th>Category</th>
            <th>Mode</th>
            <th className="align-right">Amount</th>
            <th className="align-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="et-cell-date">{tx.date}</td>
              <td>
                <div className="et-tx-title">{tx.title}</div>
                {tx.notes && <div className="et-tx-notes">{tx.notes}</div>}
              </td>
              <td>
                <span className={`et-cat-chip ${tx.type}`}>{tx.category}</span>
              </td>
              <td className="et-cell-mode">{tx.paymentMethod || '—'}</td>
              <td className={`align-right et-cell-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </td>
              <td className="align-right">
                <div className="et-row-actions">
                  <button
                    type="button"
                    className="et-action-btn edit"
                    onClick={() => onEdit(tx)}
                    title="Edit transaction"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="et-action-btn delete"
                    onClick={() => onDelete(tx.id, tx.title)}
                    title="Delete transaction"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionList;
