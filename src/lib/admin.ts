import { supabase } from './supabase';
import type { Database } from './types';

type BookUpdate = Database['public']['Tables']['books']['Update'];

export async function approveListing(id: string): Promise<void> {
  const { error } = await supabase
    .from('books')
    .update({
      listing_status: 'approved',
      rejection_reason: null,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) throw error;
}

export async function rejectListing(id: string, reason: string): Promise<void> {
  const { error } = await supabase
    .from('books')
    .update({
      listing_status: 'rejected',
      rejection_reason: reason.trim() || null,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) throw error;
}

export async function setListingSold(id: string, sold: boolean): Promise<void> {
  const { error } = await supabase
    .from('books')
    .update({ status: sold ? 'sold' : 'available' })
    .eq('id', id);
  if (error) throw error;
}

export async function saveListingEdits(id: string, patch: BookUpdate): Promise<void> {
  const { error } = await supabase.from('books').update(patch).eq('id', id);
  if (error) throw error;
}
