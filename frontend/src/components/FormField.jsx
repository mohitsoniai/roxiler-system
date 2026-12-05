import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder,
  required = false,
  maxLength,
  showCounter = false,
  options = [],
  rows = 3,
  disabled = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className="form-field">
      <div className="form-label-row">
        <label htmlFor={id} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
        {showCounter && maxLength && (
          <span className="form-counter">
            {(value || '').length} / {maxLength}
          </span>
        )}
      </div>

      {type === 'textarea' ? (
        <textarea
          id={id}
          rows={rows}
          className={`form-textarea${error ? ' has-error' : ''}`}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
        />
      ) : type === 'select' ? (
        <select
          id={id}
          className={`form-select${error ? ' has-error' : ''}`}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'password' ? (
        <div className="password-input-wrap">
          <input
            id={id}
            type={inputType}
            className={`form-input${error ? ' has-error' : ''}`}
            style={{ paddingRight: '38px' }}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
          />
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      ) : (
        <input
          id={id}
          type={inputType}
          className={`form-input${error ? ' has-error' : ''}`}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
        />
      )}

      {hint && !error && <span className="form-hint">{hint}</span>}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
