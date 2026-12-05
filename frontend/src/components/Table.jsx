import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

export default function Table({
  columns,
  data,
  loading = false,
  error = '',
  emptyMessage = 'No records found.',
  sortBy,
  order,
  onSort,
  rowKey = 'id',
}) {
  const handleSortClick = (key) => {
    if (!onSort) return;
    if (sortBy === key) {
      onSort(key, order === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  if (loading) {
    return (
      <div className="table-container">
        <LoadingSpinner label="Loading records..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="table-container">
        <div className="table-state" style={{ color: 'var(--danger)' }}>
          {error}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="table-container">
        <div className="table-state">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = col.sortable && sortBy === (col.sortKey || col.key);
              return (
                <th key={col.key}>
                  {col.sortable ? (
                    <button
                      type="button"
                      className="sortable-header"
                      onClick={() => handleSortClick(col.sortKey || col.key)}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        order === 'asc' ? (
                          <ArrowUp size={14} />
                        ) : (
                          <ArrowDown size={14} />
                        )
                      ) : (
                        <ArrowUpDown size={14} opacity={0.45} />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
