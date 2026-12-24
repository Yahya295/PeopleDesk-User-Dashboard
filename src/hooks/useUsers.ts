import { useCallback, useEffect, useRef, useState } from 'react';
import { createUser as insertUser, deleteUser as removeUser, listUsers, updateUser as saveUser } from '../lib/users';
import type { User, UserFormValues } from '../types/user';

export interface UserNotice {
  kind: 'success' | 'error';
  source: 'load' | 'mutation';
  message: string;
}

export type PendingMutation =
  | { kind: 'create' }
  | { kind: 'update'; userId: string }
  | { kind: 'delete'; userId: string }
  | null;

export interface UseUsersResult {
  users: User[];
  isLoading: boolean;
  pendingMutation: PendingMutation;
  notice: UserNotice | null;
  mutationError: string | null;
  loadUsers: () => Promise<void>;
  createUser: (values: UserFormValues) => Promise<User | null>;
  updateUser: (id: string, values: UserFormValues) => Promise<User | null>;
  deleteUser: (id: string) => Promise<boolean>;
  dismissNotice: () => void;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

export function useUsers(): UseUsersResult {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation>(null);
  const [notice, setNotice] = useState<UserNotice | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const loadSequence = useRef(0);
  const mutationLock = useRef(false);

  const loadUsers = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setIsLoading(true);
    try {
      const rows = await listUsers();
      if (sequence !== loadSequence.current) return;
      setUsers(rows);
      setNotice(null);
      setMutationError(null);
    } catch (error: unknown) {
      if (sequence !== loadSequence.current) return;
      setNotice({ kind: 'error', source: 'load', message: errorMessage(error) });
    } finally {
      if (sequence === loadSequence.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
    return () => {
      loadSequence.current += 1;
    };
  }, [loadUsers]);

  const create = useCallback(async (values: UserFormValues): Promise<User | null> => {
    if (mutationLock.current) return null;
    mutationLock.current = true;
    setPendingMutation({ kind: 'create' });
    setNotice(null);
    setMutationError(null);
    try {
      const created = await insertUser(values);
      setUsers((current) => [created, ...current.filter((user) => user.id !== created.id)]);
      setNotice({ kind: 'success', source: 'mutation', message: `${created.username} was added.` });
      setMutationError(null);
      return created;
    } catch (error: unknown) {
      const message = errorMessage(error);
      setNotice({ kind: 'error', source: 'mutation', message });
      setMutationError(message);
      return null;
    } finally {
      mutationLock.current = false;
      setPendingMutation(null);
    }
  }, []);

  const update = useCallback(async (id: string, values: UserFormValues): Promise<User | null> => {
    if (mutationLock.current) return null;
    mutationLock.current = true;
    setPendingMutation({ kind: 'update', userId: id });
    setNotice(null);
    setMutationError(null);
    try {
      const updated = await saveUser(id, values);
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      setNotice({ kind: 'success', source: 'mutation', message: `${updated.username} was updated.` });
      setMutationError(null);
      return updated;
    } catch (error: unknown) {
      const message = errorMessage(error);
      setNotice({ kind: 'error', source: 'mutation', message });
      setMutationError(message);
      return null;
    } finally {
      mutationLock.current = false;
      setPendingMutation(null);
    }
  }, []);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    if (mutationLock.current) return false;
    mutationLock.current = true;
    setPendingMutation({ kind: 'delete', userId: id });
    setNotice(null);
    setMutationError(null);
    try {
      const deletedId = await removeUser(id);
      setUsers((current) => current.filter((user) => user.id !== deletedId));
      setNotice({ kind: 'success', source: 'mutation', message: 'User deleted.' });
      setMutationError(null);
      return true;
    } catch (error: unknown) {
      const message = errorMessage(error);
      setNotice({ kind: 'error', source: 'mutation', message });
      setMutationError(message);
      return false;
    } finally {
      mutationLock.current = false;
      setPendingMutation(null);
    }
  }, []);

  return {
    users,
    isLoading,
    pendingMutation,
    notice,
    mutationError,
    loadUsers,
    createUser: create,
    updateUser: update,
    deleteUser: remove,
    dismissNotice: () => {
      setNotice(null);
      setMutationError(null);
    },
  };
}
