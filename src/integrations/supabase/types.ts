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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      AbstractPerson: {
        Row: {
          email: string
          failedAttempts: number
          fullName: string
          lockedUntil: string | null
          personId: string
        }
        ComputedFields: never
        Insert: {
          email: string
          failedAttempts?: number
          fullName: string
          lockedUntil?: string | null
          personId: string
        }
        Update: {
          email?: string
          failedAttempts?: number
          fullName?: string
          lockedUntil?: string | null
          personId?: string
        }
        Relationships: []
      }
      Admin: {
        Row: {
          adminId: string
        }
        ComputedFields: never
        Insert: {
          adminId: string
        }
        Update: {
          adminId?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_Admin_adminId"
            columns: ["adminId"]
            isOneToOne: true
            referencedRelation: "AbstractPerson"
            referencedColumns: ["personId"]
          },
        ]
      }
      BalanceLog: {
        Row: {
          adminId: string
          amount: number
          balanceAfter: number
          balanceBefore: number
          date: string
          logId: number
          userId: string
        }
        ComputedFields: never
        Insert: {
          adminId: string
          amount: number
          balanceAfter: number
          balanceBefore: number
          date?: string
          logId?: number
          userId: string
        }
        Update: {
          adminId?: string
          amount?: number
          balanceAfter?: number
          balanceBefore?: number
          date?: string
          logId?: number
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_BalanceLog_adminId"
            columns: ["adminId"]
            isOneToOne: false
            referencedRelation: "Admin"
            referencedColumns: ["adminId"]
          },
          {
            foreignKeyName: "fk_BalanceLog_userId"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "User"
            referencedColumns: ["userId"]
          },
        ]
      }
      booking_requests: {
        Row: {
          request_id: string
          ticket_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          request_id: string
          ticket_id: number
          user_id: string
        }
        Update: {
          request_id?: string
          ticket_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "Ticket"
            referencedColumns: ["ticketId"]
          },
        ]
      }
      ExportRecord: {
        Row: {
          exportedAt: string
          exportId: number
          fileName: string
          reportId: number
        }
        ComputedFields: never
        Insert: {
          exportedAt?: string
          exportId?: number
          fileName: string
          reportId: number
        }
        Update: {
          exportedAt?: string
          exportId?: number
          fileName?: string
          reportId?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_ExportRecord_reportId"
            columns: ["reportId"]
            isOneToOne: false
            referencedRelation: "Report"
            referencedColumns: ["reportId"]
          },
        ]
      }
      Fare: {
        Row: {
          destinationStationId: number
          fareId: number
          price: number
          sourceStationId: number
          ticketClass: string
        }
        ComputedFields: never
        Insert: {
          destinationStationId: number
          fareId?: number
          price: number
          sourceStationId: number
          ticketClass: string
        }
        Update: {
          destinationStationId?: number
          fareId?: number
          price?: number
          sourceStationId?: number
          ticketClass?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_Fare_destinationStationId"
            columns: ["destinationStationId"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["stationId"]
          },
          {
            foreignKeyName: "fk_Fare_sourceStationId"
            columns: ["sourceStationId"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["stationId"]
          },
        ]
      }
      Receipt: {
        Row: {
          fileName: string
          printedAt: string
          receiptId: number
          ticketId: number
        }
        ComputedFields: never
        Insert: {
          fileName: string
          printedAt?: string
          receiptId?: number
          ticketId: number
        }
        Update: {
          fileName?: string
          printedAt?: string
          receiptId?: number
          ticketId?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_Receipt_ticketId"
            columns: ["ticketId"]
            isOneToOne: false
            referencedRelation: "Ticket"
            referencedColumns: ["ticketId"]
          },
        ]
      }
      Report: {
        Row: {
          adminId: string
          dateFrom: string
          dateTo: string
          reportId: number
          stationId: number | null
          ticketClass: string | null
          totalMoney: number
          totalTickets: number
        }
        ComputedFields: never
        Insert: {
          adminId: string
          dateFrom: string
          dateTo: string
          reportId?: number
          stationId?: number | null
          ticketClass?: string | null
          totalMoney?: number
          totalTickets?: number
        }
        Update: {
          adminId?: string
          dateFrom?: string
          dateTo?: string
          reportId?: number
          stationId?: number | null
          ticketClass?: string | null
          totalMoney?: number
          totalTickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_Report_adminId"
            columns: ["adminId"]
            isOneToOne: false
            referencedRelation: "Admin"
            referencedColumns: ["adminId"]
          },
          {
            foreignKeyName: "fk_Report_stationId"
            columns: ["stationId"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["stationId"]
          },
        ]
      }
      Station: {
        Row: {
          code: string
          name: string
          stationId: number
        }
        ComputedFields: never
        Insert: {
          code: string
          name: string
          stationId?: number
        }
        Update: {
          code?: string
          name?: string
          stationId?: number
        }
        Relationships: []
      }
      Ticket: {
        Row: {
          destinationStationId: number
          sourceStationId: number
          status: string
          ticketClass: string
          ticketId: number
          ticketNumber: string
          totalPrice: number
          travelDate: string
          tripType: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          destinationStationId: number
          sourceStationId: number
          status?: string
          ticketClass: string
          ticketId?: number
          ticketNumber: string
          totalPrice: number
          travelDate: string
          tripType: string
          userId: string
        }
        Update: {
          destinationStationId?: number
          sourceStationId?: number
          status?: string
          ticketClass?: string
          ticketId?: number
          ticketNumber?: string
          totalPrice?: number
          travelDate?: string
          tripType?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_Ticket_destinationStationId"
            columns: ["destinationStationId"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["stationId"]
          },
          {
            foreignKeyName: "fk_Ticket_sourceStationId"
            columns: ["sourceStationId"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["stationId"]
          },
          {
            foreignKeyName: "fk_Ticket_userId"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "User"
            referencedColumns: ["userId"]
          },
        ]
      }
      User: {
        Row: {
          balance: number
          userId: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          userId: string
        }
        Update: {
          balance?: number
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_User_userId"
            columns: ["userId"]
            isOneToOne: true
            referencedRelation: "AbstractPerson"
            referencedColumns: ["personId"]
          },
        ]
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
      add_station: { Args: { _code: string; _name: string }; Returns: Json }
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      app_today: { Args: Record<PropertyKey, never>; Returns: string }
      book_ticket: {
        Args: {
          _destination: number
          _request_id: string
          _source: number
          _ticket_class: string
          _trip_type: string
        }
        Returns: Json
      }
      ensure_person: {
        Args: { _email: string; _id: string; _name: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_tickets: { Args: Record<PropertyKey, never>; Returns: Json }
      recharge_balance: {
        Args: { _amount: number; _user_id: string }
        Returns: Json
      }
      record_receipt: { Args: { _ticket_id: number }; Returns: Json }
      save_report_export: {
        Args: {
          _date_from: string
          _date_to: string
          _file_name: string
          _station: number
          _ticket_class: string
        }
        Returns: Json
      }
      search_users: { Args: { _q: string }; Returns: Json }
      set_full_name: { Args: { _name: string }; Returns: Json }
      ticket_json: { Args: { _ticket_id: number }; Returns: Json }
      tickets_report: {
        Args: {
          _date_from: string
          _date_to: string
          _station: number
          _ticket_class: string
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
