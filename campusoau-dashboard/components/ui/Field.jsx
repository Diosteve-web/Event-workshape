const BASE =
  "w-full rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors disabled:bg-slate-50 disabled:text-slate-500";

export function Field({ id, label, error, hint, required, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span aria-hidden="true" className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

const aria = (id, error, hint) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});
const border = (error) => (error ? "border-red-400" : "border-violet-200 hover:border-violet-300");

export function Input({ id, label, error, hint, required, className = "", ...props }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required}>
      <input id={id} aria-required={required || undefined} className={`${BASE} ${border(error)} ${className}`} {...aria(id, error, hint)} {...props} />
    </Field>
  );
}

export function Textarea({ id, label, error, hint, required, rows = 4, ...props }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required}>
      <textarea id={id} rows={rows} aria-required={required || undefined} className={`${BASE} ${border(error)}`} {...aria(id, error, hint)} {...props} />
    </Field>
  );
}

export function Select({ id, label, error, hint, required, children, ...props }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required}>
      <select id={id} aria-required={required || undefined} className={`${BASE} ${border(error)}`} {...aria(id, error, hint)} {...props}>
        {children}
      </select>
    </Field>
  );
}
