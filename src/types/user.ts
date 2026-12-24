export interface User {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserFormValues {
  username: string;
  email: string;
  phone: string;
}

export interface UserInsert {
  id?: string;
  username: string;
  email: string;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserUpdate {
  username?: string;
  email?: string;
  phone?: string | null;
  updated_at?: string;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: UserInsert;
        Update: UserUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
