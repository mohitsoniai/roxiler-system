import { RotateCcw } from 'lucide-react';

export default function FilterPanel({ fields, values, onChange, onReset }) {
  const hasActiveFilters = Object.values(values).some(
    (val) => val !== '' && val !== null && val !== undefined
  );

  return (
    <div className="filter-panel">
      {fields.map((field) => (
        <div key={field.name} className="form-field">
          <label htmlFor={`filter-${field.name}`} className="form-label">
            {field.label}
          </label>
          {field.type === 'select' ? (
            <select
              id={`filter-${field.name}`}
              className="form-select"
              value={values[field.name] || ''}
              onChange={(e) => onChange(field.name, e.target.value)}
            >
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`filter-${field.name}`}
              type="text"
              className="form-input"
              placeholder={field.placeholder || `Filter by ${field.label.toLowerCase()}...`}
              value={values[field.name] || ''}
              onChange={(e) => onChange(field.name, e.target.value)}
            />
          )}
        </div>
      ))}
      <div className="filter-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>
      </div>
    </div>
  );
}
