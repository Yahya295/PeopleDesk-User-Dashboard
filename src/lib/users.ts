import type { PostgrestError } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { User, UserFormValues } from '../types/user';

export class UserDataError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'UserDataError';
    this.code = code;
  }
}

function requireClient() {
  if (!supabase) {
    throw new UserDataError(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then restart the dev server.',
    );
  }
  return supabase;
}

function mapPostgrestError(error: PostgrestError): UserDataError {
  if (error.code === '23505') {
    return new UserDataError('That username or email is already in use. Choose a different value.', error.code);
  }
  if (error.code === '42501') {
    return new UserDataError('Supabase denied this action. Sign in with an admin/operator account, or for a dummy-data project run supabase/dev-policies.sql in the Supabase SQL editor.', error.code);
  }
  if (error.code === 'PGRST116') {
    return new UserDataError('This user could not be found. Refresh the list and try again.', error.code);
  }
  return new UserDataError(`${error.message} Check your connection and the users table RLS policies.`, error.code);
}

function mapUnexpectedError(error: unknown): UserDataError {
  if (error instanceof UserDataError) return error;
  if (error instanceof Error) {
    return new UserDataError(`Could not reach Supabase: ${error.message}`);
  }
  return new UserDataError('An unexpected error occurred while contacting Supabase. Check your connection and try again.');
}

export async function listUsers(): Promise<User[]> {
  try {
    const client = requireClient();
    const { data, error } = await client.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw mapPostgrestError(error);
    return data;
  } catch (error: unknown) {
    throw mapUnexpectedError(error);
  }
}

export async function createUser(values: UserFormValues): Promise<User> {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('users')
      .insert({
        username: values.username.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || null,
      })
      .select('*')
      .single();
    if (error) throw mapPostgrestError(error);
    return data;
  } catch (error: unknown) {
    throw mapUnexpectedError(error);
  }
}

export async function updateUser(id: string, values: UserFormValues): Promise<User> {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('users')
      .update({
        username: values.username.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || null,
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw mapPostgrestError(error);
    return data;
  } catch (error: unknown) {
    throw mapUnexpectedError(error);
  }
}

export async function deleteUser(id: string): Promise<string> {
  try {
    const client = requireClient();
    const { data, error } = await client.from('users').delete().eq('id', id).select('id').single();
    if (error) throw mapPostgrestError(error);
    return data.id;
  } catch (error: unknown) {
    throw mapUnexpectedError(error);
  }
}
