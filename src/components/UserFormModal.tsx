import { useEffect, useRef, useState, type FormEvent, type SyntheticEvent } from 'react';
import type { User, UserFormValues } from '../types/user';

export interface UserFormModalProps {
  open: boolean;
  initialUser: User | null;
  isSubmitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => Promise<User | null>;
}

const emptyValues: UserFormValues = { username: '', email: '', phone: '' };

function validate(values: UserFormValues): string | null {
  const username = values.username.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (username.length < 2 || username.length > 50) return 'Username must be between 2 and 50 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
  if (phone && !/^[+()\d.\-\s]{7,25}$/.test(phone)) return 'Enter a valid phone number, or leave it blank.';
  return null;
}

export function UserFormModal({ open, initialUser, isSubmitting, submitError, onClose, onSubmit }: UserFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<UserFormValues>(emptyValues);
  const [formError, setFormError] = useState<string | null>(null);
  const isEditing = initialUser !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setValues(initialUser
      ? { username: initialUser.username, email: initialUser.email, phone: initialUser.phone ?? '' }
      : emptyValues);
    setFormError(null);
  }, [initialUser, open]);

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    if (!isSubmitting) onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate(values);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError(null);
    const saved = await onSubmit({
      username: values.username.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    });
    if (saved) onClose();
  }

  function updateField(field: keyof UserFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  return (
    <dialog
      ref={dialogRef}
      className="user-dialog"
      aria-labelledby="user-form-title"
      onCancel={handleCancel}
    >
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">USER DETAILS</p>
          <h2 id="user-form-title">{isEditing ? 'Edit user' : 'Add a user'}</h2>
        </div>
        <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose} disabled={isSubmitting}>
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <form className="user-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <label>
          Username <span className="required-mark">*</span>
          <input
            autoFocus
            autoComplete="username"
            value={values.username}
            onChange={(event) => updateField('username', event.target.value)}
            maxLength={50}
            required
          />
        </label>
        <label>
          Email <span className="required-mark">*</span>
          <input
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            required
          />
        </label>
        <label>
          Phone <span className="field-hint">Optional</span>
          <input
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            placeholder="+1 415 555 0100"
          />
        </label>

        {(formError || submitError) && <p className="form-error" role="alert">{formError ?? submitError}</p>}

        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={onClose} disabled={isSubmitting}>Cancel</button>
          <button className="button button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Create user'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
