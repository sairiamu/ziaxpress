export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null; locale: "sw" | "en"; created_at: string };
        Insert: {
          id: string;
          full_name?: string | null;
          locale?: "sw" | "en";
          created_at?: string;
        };
        Update: { full_name?: string | null; locale?: "sw" | "en" };
        Relationships: [];
      };
      seller_profiles: {
        Row: {
          user_id: string;
          status: "none" | "pending" | "approved" | "rejected" | "suspended";
          status_changed_at: string;
        };
        Insert: {
          user_id: string;
          status?: "none" | "pending" | "approved" | "rejected" | "suspended";
          status_changed_at?: string;
        };
        Update: {
          status?: "none" | "pending" | "approved" | "rejected" | "suspended";
          status_changed_at?: string;
        };
        Relationships: [];
      };
      platform_admins: {
        Row: { user_id: string; granted_at: string };
        Insert: { user_id: string; granted_at?: string };
        Update: { granted_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
