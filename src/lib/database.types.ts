export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          professional_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          birth_date: string | null;
          sex: 'male' | 'female';
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          professional_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          birth_date?: string | null;
          sex: 'male' | 'female';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          professional_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          birth_date?: string | null;
          sex?: 'male' | 'female';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assessments: {
        Row: {
          id: string;
          client_id: string;
          professional_id: string;
          sex: 'male' | 'female';
          age: number;
          weight: number;
          height: number;
          protocol: 'jp3' | 'jp7' | 'dw';
          formula: 'siri' | 'brozek' | 'behnke';
          folds: Json;
          body_fat_percentage: number;
          classification: 'low' | 'ideal' | 'overweight' | 'high';
          fat_mass: number;
          lean_mass: number;
          bmi: number;
          density: number;
          sum_folds: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          professional_id: string;
          sex: 'male' | 'female';
          age: number;
          weight: number;
          height: number;
          protocol: 'jp3' | 'jp7' | 'dw';
          formula: 'siri' | 'brozek' | 'behnke';
          folds: Json;
          body_fat_percentage: number;
          classification: 'low' | 'ideal' | 'overweight' | 'high';
          fat_mass: number;
          lean_mass: number;
          bmi: number;
          density: number;
          sum_folds: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          professional_id?: string;
          sex?: 'male' | 'female';
          age?: number;
          weight?: number;
          height?: number;
          protocol?: 'jp3' | 'jp7' | 'dw';
          formula?: 'siri' | 'brozek' | 'behnke';
          folds?: Json;
          body_fat_percentage?: number;
          classification?: 'low' | 'ideal' | 'overweight' | 'high';
          fat_mass?: number;
          lean_mass?: number;
          bmi?: number;
          density?: number;
          sum_folds?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          professional_id: string;
          plan_id: string;
          status: 'active' | 'canceled' | 'past_due' | 'trialing';
          current_period_start: string;
          current_period_end: string;
          cancel_at_period_end: boolean;
          payment_provider: string | null;
          payment_provider_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          professional_id: string;
          plan_id: string;
          status?: 'active' | 'canceled' | 'past_due' | 'trialing';
          current_period_start: string;
          current_period_end: string;
          cancel_at_period_end?: boolean;
          payment_provider?: string | null;
          payment_provider_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          professional_id?: string;
          plan_id?: string;
          status?: 'active' | 'canceled' | 'past_due' | 'trialing';
          current_period_start?: string;
          current_period_end?: string;
          cancel_at_period_end?: boolean;
          payment_provider?: string | null;
          payment_provider_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {};
    Functions: {
      handle_new_user: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      update_updated_at_column: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
    };
    Enums: {};
    CompositeTypes: {};
  };
}
