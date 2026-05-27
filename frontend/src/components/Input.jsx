import React from 'react';

const Input = React.forwardRef(({
  label,
  type = 'text',
  error,
  textarea = false,
  className = '',
  id,
  rows = 3,
  ...props
}, ref) => {
  const inputClass = `w-full px-4 py-2 bg-zinc-900 border ${
    error ? 'border-accent-rose' : 'border-zinc-800'
  } rounded-xl text-zinc-100 placeholder-zinc-500 font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:shadow-indigo-glow transition-all duration-200`;

  return (
    <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {label}
        </label>
      )}
      {textarea ? (
        <textarea
          id={id}
          ref={ref}
          className={`${inputClass} resize-none`}
          rows={rows}
          {...props}
        />
      ) : (
        <input
          id={id}
          type={type}
          ref={ref}
          className={inputClass}
          {...props}
        />
      )}
      {error && (
        <span className="text-xs text-accent-rose font-medium tracking-wide">
          {error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
