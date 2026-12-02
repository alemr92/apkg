import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';

export interface FormFieldInjectedProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
}

export interface FormFieldProps {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactElement | ((props: FormFieldInjectedProps) => ReactNode);
}

export function FormField({
  id: providedId,
  label,
  hint,
  error,
  required = false,
  className = '',
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const id = providedId || `field-${generatedId}`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  const injectedProps: FormFieldInjectedProps = {
    id,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    'aria-required': required ? true : undefined,
  };

  let control: ReactNode;
  if (typeof children === 'function') {
    control = children(injectedProps);
  } else if (isValidElement<FormFieldInjectedProps>(children)) {
    control = cloneElement(children, injectedProps);
  } else {
    control = children;
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[var(--foreground)]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--coral)]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {control}

      {hint && (
        <p id={hintId} className="text-xs text-[var(--muted-foreground)]">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--coral)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
