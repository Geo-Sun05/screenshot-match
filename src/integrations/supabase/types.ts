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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      annees_academiques: {
        Row: {
          active: boolean
          created_at: string
          date_debut: string
          date_fin: string
          id: string
          libelle: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          date_debut: string
          date_fin: string
          id?: string
          libelle: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          date_debut?: string
          date_fin?: string
          id?: string
          libelle?: string
          updated_at?: string
        }
        Relationships: []
      }
      classes: {
        Row: {
          annee_academique_id: string
          capacite: number | null
          created_at: string
          id: string
          niveau_id: string
          nom: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annee_academique_id: string
          capacite?: number | null
          created_at?: string
          id?: string
          niveau_id: string
          nom: string
          updated_at?: string
        }
        Update: {
          annee_academique_id?: string
          capacite?: number | null
          created_at?: string
          id?: string
          niveau_id?: string
          nom?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_annee_academique_id_fkey"
            columns: ["annee_academique_id"]
            isOneToOne: false
            referencedRelation: "annees_academiques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "niveaux"
            referencedColumns: ["id"]
          },
        ]
      }
      departements: {
        Row: {
          code: string
          created_at: string
          faculte_id: string
          id: string
          nom: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          faculte_id: string
          id?: string
          nom: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          faculte_id?: string
          id?: string
          nom?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departements_faculte_id_fkey"
            columns: ["faculte_id"]
            isOneToOne: false
            referencedRelation: "facultes"
            referencedColumns: ["id"]
          },
        ]
      }
      facultes: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          nom: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          updated_at?: string
        }
        Relationships: []
      }
      formations: {
        Row: {
          code: string
          created_at: string
          departement_id: string
          description: string | null
          diplome: Database["public"]["Enums"]["diplome_type"]
          duree_annees: number
          id: string
          intitule: string
          responsable_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          departement_id: string
          description?: string | null
          diplome: Database["public"]["Enums"]["diplome_type"]
          duree_annees: number
          id?: string
          intitule: string
          responsable_id?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          departement_id?: string
          description?: string | null
          diplome?: Database["public"]["Enums"]["diplome_type"]
          duree_annees?: number
          id?: string
          intitule?: string
          responsable_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "formations_departement_id_fkey"
            columns: ["departement_id"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "formations_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_connexions: {
        Row: {
          adresse_ip: string | null
          created_at: string
          evenement: string
          id: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          adresse_ip?: string | null
          created_at?: string
          evenement: string
          id?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          adresse_ip?: string | null
          created_at?: string
          evenement?: string
          id?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_connexions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      matieres: {
        Row: {
          code_ue: string
          coefficient: number
          created_at: string
          credits: number
          id: string
          intitule: string
          niveau_id: string
          semestre: number
          updated_at: string
          volume_horaire: number
        }
        ComputedFields: never
        Insert: {
          code_ue: string
          coefficient: number
          created_at?: string
          credits: number
          id?: string
          intitule: string
          niveau_id: string
          semestre: number
          updated_at?: string
          volume_horaire: number
        }
        Update: {
          code_ue?: string
          coefficient?: number
          created_at?: string
          credits?: number
          id?: string
          intitule?: string
          niveau_id?: string
          semestre?: number
          updated_at?: string
          volume_horaire?: number
        }
        Relationships: [
          {
            foreignKeyName: "matieres_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "niveaux"
            referencedColumns: ["id"]
          },
        ]
      }
      niveaux: {
        Row: {
          code: string
          created_at: string
          formation_id: string
          id: string
          libelle: string
          ordre: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          formation_id: string
          id?: string
          libelle: string
          ordre: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          formation_id?: string
          id?: string
          libelle?: string
          ordre?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "niveaux_formation_id_fkey"
            columns: ["formation_id"]
            isOneToOne: false
            referencedRelation: "formations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          actif: boolean
          created_at: string
          email: string
          id: string
          nom: string
          prenom: string
          telephone: string | null
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          created_at?: string
          email: string
          id: string
          nom?: string
          prenom?: string
          telephone?: string | null
        }
        Update: {
          actif?: boolean
          created_at?: string
          email?: string
          id?: string
          nom?: string
          prenom?: string
          telephone?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      definir_annee_active: { Args: { _annee_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      journaliser_echec: {
        Args: { _adresse_ip?: string; _email: string; _user_agent?: string }
        Returns: undefined
      }
      journaliser_evenement: {
        Args: { _adresse_ip?: string; _evenement: string; _user_agent?: string }
        Returns: undefined
      }
      remplacer_roles: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "administrateur"
        | "direction"
        | "scolarite"
        | "enseignant"
        | "comptable"
        | "etudiant"
      diplome_type: "licence" | "master" | "doctorat" | "autre"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: [
        "administrateur",
        "direction",
        "scolarite",
        "enseignant",
        "comptable",
        "etudiant",
      ],
      diplome_type: ["licence", "master", "doctorat", "autre"],
    },
  },
} as const
