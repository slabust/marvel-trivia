export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      challenges: {
        Row: {
          id: string;
          code: string;
          host_id: string | null;
          host_guest_token: string | null;
          host_display_name: string | null;
          universe: "marvel" | "dc";
          config: Json;
          question_ids: string[];
          status: "open" | "completed" | "expired";
          created_at: string;
          expires_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          host_id?: string | null;
          host_guest_token?: string | null;
          host_display_name?: string | null;
          universe: "marvel" | "dc";
          config: Json;
          question_ids: string[];
          status?: "open" | "completed" | "expired";
          created_at?: string;
          expires_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          host_id?: string | null;
          host_guest_token?: string | null;
          host_display_name?: string | null;
          universe?: "marvel" | "dc";
          config?: Json;
          question_ids?: string[];
          status?: "open" | "completed" | "expired";
          created_at?: string;
          expires_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "challenges_host_id_fkey";
            columns: ["host_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      challenge_runs: {
        Row: {
          id: string;
          challenge_id: string;
          user_id: string | null;
          guest_token: string | null;
          display_name: string;
          score: number;
          correct_count: number;
          total_answered: number;
          streak_best: number;
          avg_response_ms: number;
          answers: Json;
          finished_at: string;
        };
        Insert: {
          id?: string;
          challenge_id: string;
          user_id?: string | null;
          guest_token?: string | null;
          display_name?: string;
          score?: number;
          correct_count?: number;
          total_answered?: number;
          streak_best?: number;
          avg_response_ms?: number;
          answers?: Json;
          finished_at?: string;
        };
        Update: {
          id?: string;
          challenge_id?: string;
          user_id?: string | null;
          guest_token?: string | null;
          display_name?: string;
          score?: number;
          correct_count?: number;
          total_answered?: number;
          streak_best?: number;
          avg_response_ms?: number;
          answers?: Json;
          finished_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "challenge_runs_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "challenge_runs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      solo_scores: {
        Row: {
          id: string;
          user_id: string;
          universe: "marvel" | "dc";
          score: number;
          accuracy: number;
          correct_count: number;
          total_answered: number;
          streak_best: number;
          config: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          universe: "marvel" | "dc";
          score: number;
          accuracy?: number;
          correct_count?: number;
          total_answered?: number;
          streak_best?: number;
          config?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          universe?: "marvel" | "dc";
          score?: number;
          accuracy?: number;
          correct_count?: number;
          total_answered?: number;
          streak_best?: number;
          config?: Json | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "solo_scores_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
