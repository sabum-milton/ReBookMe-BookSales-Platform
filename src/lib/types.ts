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
      sellers: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string;
          whatsapp: string | null;
          date_of_birth: string;
          previous_school: string | null;
          current_school: string | null;
          location: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          phone: string;
          whatsapp?: string | null;
          date_of_birth: string;
          previous_school?: string | null;
          current_school?: string | null;
          location?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          phone?: string;
          whatsapp?: string | null;
          date_of_birth?: string;
          previous_school?: string | null;
          current_school?: string | null;
          location?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      books: {
        Row: {
          id: string;
          seller_id: string;
          title: string;
          author: string | null;
          edition: string | null;
          subject: string;
          level: 'ordinary' | 'advanced';
          material_type: string;
          condition: string;
          price: number;
          commission: number;
          final_price: number;
          delivery_option: string;
          image_url: string | null;
          additional_info: string | null;
          grade: string | null;
          status: 'available' | 'sold' | 'pending';
          listing_status: 'pending' | 'approved' | 'rejected';
          rejection_reason: string | null;
          reviewed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          seller_id: string;
          title: string;
          author?: string | null;
          edition?: string | null;
          subject: string;
          level: 'ordinary' | 'advanced';
          material_type?: string;
          condition?: string;
          price: number;
          delivery_option?: string;
          image_url?: string | null;
          additional_info?: string | null;
          grade?: string | null;
          status?: 'available' | 'sold' | 'pending';
          listing_status?: 'pending' | 'approved' | 'rejected';
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          seller_id?: string;
          title?: string;
          author?: string | null;
          edition?: string | null;
          subject?: string;
          level?: 'ordinary' | 'advanced';
          material_type?: string;
          condition?: string;
          price?: number;
          delivery_option?: string;
          image_url?: string | null;
          additional_info?: string | null;
          grade?: string | null;
          status?: 'available' | 'sold' | 'pending';
          listing_status?: 'pending' | 'approved' | 'rejected';
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'books_seller_id_fkey';
            columns: ['seller_id'];
            isOneToOne: false;
            referencedRelation: 'sellers';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_moderator: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      register_seller: {
        Args: {
          p_name: string;
          p_email: string;
          p_phone: string;
          p_date_of_birth: string;
          p_previous_school?: string | null;
          p_current_school?: string | null;
          p_location?: string | null;
          p_whatsapp?: string | null;
        };
        Returns: string;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Seller = Database['public']['Tables']['sellers']['Row'];
export type Book = Database['public']['Tables']['books']['Row'];

export type BookWithSeller = Book & {
  sellers: Pick<
    Seller,
    'id' | 'name' | 'phone' | 'whatsapp' | 'current_school' | 'location' | 'is_verified'
  > | null;
};

// Seller contact fields needed by moderators, excluding private details
// such as email and date of birth.
export type ModeratorSeller = Pick<
  Seller,
  | 'id'
  | 'name'
  | 'phone'
  | 'whatsapp'
  | 'current_school'
  | 'previous_school'
  | 'location'
  | 'is_verified'
  | 'created_at'
>;

export type BookForReview = Book & {
  sellers: ModeratorSeller | null;
};
