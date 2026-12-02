import { useCallback, useRef, useState } from 'react';
import { clientDetailErrors, type ClientDetails } from '../../data/clientDetails';

type Field = keyof ClientDetails;
type Errors = Partial<Record<Field, { message: string }>>;
const FIELDS: Field[] = ['clientName', 'clientPhone'];

/**
 * The booking form's name and phone, without react-hook-form and zod (~60 KB gzip off the client
 * page). It behaves like the `onTouched` form it replaces: a field is checked when it loses focus,
 * then on every change; a submit checks both, focuses the first wrong one and hands over the
 * trimmed name. The same shape as react-hook-form's API so TextField spreads `register(...)`.
 */
export function useClientForm(initial: ClientDetails) {
  const [values, setValues] = useState<ClientDetails>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [submitCount, setSubmitCount] = useState(0);
  const touched = useRef<Set<Field>>(new Set());
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
  // Handlers read the latest values without being recreated on every keystroke.
  const latest = useRef({ values, submitCount });
  latest.current = { values, submitCount };

  const check = useCallback((field: Field, value: string) => {
    const message = clientDetailErrors[field](value);
    setErrors((prev) => {
      if ((prev[field]?.message ?? null) === message) return prev;
      const next = { ...prev };
      if (message) next[field] = { message };
      else delete next[field];
      return next;
    });
  }, []);

  const register = (field: Field) => ({
    name: field,
    value: values[field],
    onChange: async (e: { target: { value: string } }) => {
      const value = e.target.value;
      setValues((prev) => ({ ...prev, [field]: value }));
      if (touched.current.has(field) || latest.current.submitCount > 0) check(field, value);
    },
    onBlur: async () => {
      touched.current.add(field);
      check(field, latest.current.values[field]);
    },
    ref: (el: HTMLInputElement | null) => {
      inputs.current[field] = el;
    },
  });

  const handleSubmit = (onValid: (v: ClientDetails) => void) => () => {
    const v = latest.current.values;
    setSubmitCount((n) => n + 1);
    const found: Errors = {};
    for (const f of FIELDS) {
      const message = clientDetailErrors[f](v[f]);
      if (message) found[f] = { message };
    }
    setErrors(found);
    const first = FIELDS.find((f) => found[f]);
    if (first) {
      inputs.current[first]?.focus();
      return;
    }
    onValid({ clientName: v.clientName.trim(), clientPhone: v.clientPhone });
  };

  const reset = (next: ClientDetails) => {
    setValues(next);
    setErrors({});
    setSubmitCount(0);
    touched.current.clear();
  };

  const setError = (field: Field, error: { message: string }, options?: { shouldFocus?: boolean }) => {
    setErrors((prev) => ({ ...prev, [field]: { message: error.message } }));
    if (options?.shouldFocus) inputs.current[field]?.focus();
  };

  const clearErrors = () => setErrors({});

  return { register, handleSubmit, reset, setError, clearErrors, formState: { errors, submitCount } };
}
