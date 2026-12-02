import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useClientForm } from './useClientForm';
import type { ClientDetails } from '../../data/clientDetails';

function Form({ onValid, initial = { clientName: '', clientPhone: '' } }: { onValid: (v: ClientDetails) => void; initial?: ClientDetails }) {
  const { register, handleSubmit, reset, setError, clearErrors, formState: { errors, submitCount } } = useClientForm(initial);
  return (
    <div>
      <input aria-label="name" {...register('clientName')} />
      <span data-testid="name-error">{errors.clientName?.message ?? ''}</span>
      <input aria-label="phone" {...register('clientPhone')} />
      <span data-testid="phone-error">{errors.clientPhone?.message ?? ''}</span>
      <span data-testid="count">{submitCount}</span>
      <button onClick={handleSubmit(onValid)}>send</button>
      <button onClick={() => reset({ clientName: 'Lina', clientPhone: '' })}>reset</button>
      <button onClick={() => setError('clientPhone', { message: 'server' }, { shouldFocus: true })}>server</button>
      <button onClick={clearErrors}>clear</button>
    </div>
  );
}

const name = () => screen.getByLabelText('name') as HTMLInputElement;
const phone = () => screen.getByLabelText('phone') as HTMLInputElement;
const err = (f: 'name' | 'phone') => screen.getByTestId(`${f}-error`).textContent;

describe('useClientForm', () => {
  it('says nothing while typing an untouched field, checks it on blur, then on every change', () => {
    render(<Form onValid={vi.fn()} />);
    fireEvent.change(name(), { target: { value: 'L' } });
    expect(err('name')).toBe('');
    fireEvent.blur(name());
    expect(err('name')).toBe('form.error.nameLength');
    fireEvent.change(name(), { target: { value: 'Lina' } });
    expect(err('name')).toBe('');
    fireEvent.change(name(), { target: { value: '' } });
    expect(err('name')).toBe('form.error.nameRequired');
  });

  it('a submit shows every error, focuses the first wrong field and then re-checks on change', () => {
    const onValid = vi.fn();
    render(<Form onValid={onValid} />);
    fireEvent.click(screen.getByText('send'));
    expect(onValid).not.toHaveBeenCalled();
    expect(err('name')).toBe('form.error.nameRequired');
    expect(err('phone')).toBe('form.error.phoneRequired');
    expect(document.activeElement).toBe(name());
    expect(screen.getByTestId('count').textContent).toBe('1');
    fireEvent.change(phone(), { target: { value: '123' } });
    expect(err('phone')).toBe('form.error.phone');
  });

  it('hands over the trimmed name and the phone as typed', () => {
    const onValid = vi.fn();
    render(<Form onValid={onValid} />);
    fireEvent.change(name(), { target: { value: '  Lina  ' } });
    fireEvent.change(phone(), { target: { value: '0550 12 34 56' } });
    fireEvent.click(screen.getByText('send'));
    expect(onValid).toHaveBeenCalledWith({ clientName: 'Lina', clientPhone: '0550 12 34 56' });
  });

  it('starts from the given values; reset replaces them and forgets errors, touches and submits', () => {
    render(<Form onValid={vi.fn()} initial={{ clientName: 'Sara', clientPhone: '0550123456' }} />);
    expect(name().value).toBe('Sara');
    fireEvent.click(screen.getByText('send'));
    fireEvent.change(phone(), { target: { value: '' } });
    expect(err('phone')).toBe('form.error.phoneRequired');
    fireEvent.click(screen.getByText('reset'));
    expect(name().value).toBe('Lina');
    expect(err('phone')).toBe('');
    expect(screen.getByTestId('count').textContent).toBe('0');
    fireEvent.change(phone(), { target: { value: '1' } });
    expect(err('phone')).toBe(''); // untouched again
  });

  it('shows a server error on a field and focuses it; clearErrors removes it', () => {
    render(<Form onValid={vi.fn()} />);
    fireEvent.click(screen.getByText('server'));
    expect(err('phone')).toBe('server');
    expect(document.activeElement).toBe(phone());
    fireEvent.click(screen.getByText('clear'));
    expect(err('phone')).toBe('');
  });
});
