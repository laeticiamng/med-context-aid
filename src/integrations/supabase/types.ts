export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          country: string | null
          created_at: string
          event_type: string
          id: string
          page_path: string
          referrer: string | null
          screen_width: number | null
          session_id: string | null
          user_agent: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          event_type?: string
          id?: string
          page_path: string
          referrer?: string | null
          screen_width?: number | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          event_type?: string
          id?: string
          page_path?: string
          referrer?: string | null
          screen_width?: number | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      communication_scores: {
        Row: {
          clarte_commentaire: string
          clarte_score: number
          commentaire_global: string
          created_at: string
          empathie_commentaire: string
          empathie_score: number
          id: string
          sdd_numero: number
          sdd_titre: string
          structure_commentaire: string
          structure_score: number
          suggestions: string[]
          total_score: number
          transcription: string | null
          type_station: string
          user_id: string | null
        }
        Insert: {
          clarte_commentaire: string
          clarte_score: number
          commentaire_global: string
          created_at?: string
          empathie_commentaire: string
          empathie_score: number
          id?: string
          sdd_numero: number
          sdd_titre: string
          structure_commentaire: string
          structure_score: number
          suggestions?: string[]
          total_score: number
          transcription?: string | null
          type_station: string
          user_id?: string | null
        }
        Update: {
          clarte_commentaire?: string
          clarte_score?: number
          commentaire_global?: string
          created_at?: string
          empathie_commentaire?: string
          empathie_score?: number
          id?: string
          sdd_numero?: number
          sdd_titre?: string
          structure_commentaire?: string
          structure_score?: number
          suggestions?: string[]
          total_score?: number
          transcription?: string | null
          type_station?: string
          user_id?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      ecos_rules: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      email_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      user_fiches: {
        Row: {
          categorie: string
          contenu: string
          created_at: string
          hits: number
          id: string
          priorite: number
          resume_rapide: string | null
          sync_id: string
          tags: string[]
          titre: string
          updated_at: string
          user_id: string
        }
        Insert: {
          categorie?: string
          contenu?: string
          created_at?: string
          hits?: number
          id?: string
          priorite?: number
          resume_rapide?: string | null
          sync_id: string
          tags?: string[]
          titre: string
          updated_at?: string
          user_id: string
        }
        Update: {
          categorie?: string
          contenu?: string
          created_at?: string
          hits?: number
          id?: string
          priorite?: number
          resume_rapide?: string | null
          sync_id?: string
          tags?: string[]
          titre?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sdd_progress: {
        Row: {
          dates_revisions: string[]
          ease_factor: number | null
          favori: boolean
          id: string
          interval: number | null
          next_review_date: string | null
          notes_personnelles: string
          scores_moyens: number[]
          sdd_numero: number
          statut_revision: string
          updated_at: string
          user_id: string
        }
        Insert: {
          dates_revisions?: string[]
          ease_factor?: number | null
          favori?: boolean
          id?: string
          interval?: number | null
          next_review_date?: string | null
          notes_personnelles?: string
          scores_moyens?: number[]
          sdd_numero: number
          statut_revision?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          dates_revisions?: string[]
          ease_factor?: number | null
          favori?: boolean
          id?: string
          interval?: number | null
          next_review_date?: string | null
          notes_personnelles?: string
          scores_moyens?: number[]
          sdd_numero?: number
          statut_revision?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          duration: number | null
          ended_at: string | null
          fiches_displayed: Json
          id: string
          started_at: string
          sync_id: string
          transcription: string
          updated_at: string
          user_id: string
        }
        Insert: {
          duration?: number | null
          ended_at?: string | null
          fiches_displayed?: Json
          id?: string
          started_at?: string
          sync_id: string
          transcription?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          duration?: number | null
          ended_at?: string | null
          fiches_displayed?: Json
          id?: string
          started_at?: string
          sync_id?: string
          transcription?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_training_sessions: {
        Row: {
          date: string
          duree_total: number
          id: string
          mode: string
          score_max: number
          score_total: number
          stations: Json
          sync_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          date?: string
          duree_total?: number
          id?: string
          mode?: string
          score_max?: number
          score_total?: number
          stations?: Json
          sync_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          date?: string
          duree_total?: number
          id?: string
          mode?: string
          score_max?: number
          score_total?: number
          stations?: Json
          sync_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
