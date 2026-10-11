import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ListingReviewPanel } from './ListingReviewPanel';
import { AlertTriangle, Loader2, LogOut, RefreshCw } from 'lucide-react';
import type { BookForReview } from '../../lib/types';

interface AdminDashboardProps {
  onSignOut: () => void;
}

type Tab = 'pending' | 'approved' | 'rejected' | 'sold';

const SELECT_FIELDS =
  '*, sellers(id, name, phone, whatsapp, current_school, previous_school, location, is_verified, created_at)';

const TABS: { id: Tab; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'sold', label: 'Sold' },
];

export function AdminDashboard({ onSignOut }: AdminDashboardProps) {
  const [books, setBooks] = useState<BookForReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('pending');
  const [reloadToken, setReloadToken] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('books')
      .select(SELECT_FIELDS)
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Failed to load submissions for review', fetchError);
      setError('We could not load the submissions right now. Please try again in a moment.');
      setBooks([]);
    } else {
      setBooks((data as BookForReview[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load, reloadToken]);

  const refresh = () => setReloadToken((token) => token + 1);

  const grouped = useMemo(() => {
    return {
      pending: books.filter((book) => book.listing_status === 'pending' && book.status !== 'sold'),
      approved: books.filter((book) => book.listing_status === 'approved' && book.status !== 'sold'),
      rejected: books.filter((book) => book.listing_status === 'rejected' && book.status !== 'sold'),
      sold: books.filter((book) => book.status === 'sold'),
    } as Record<Tab, BookForReview[]>;
  }, [books]);

  const visible = grouped[tab];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Review Dashboard</h1>
          <p className="text-gray-600">Approve, reject, edit and manage every listing.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === item.id
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {item.label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tab === item.id ? 'bg-white/25' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {grouped[item.id].length}
            </span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="bg-white border border-gray-100 rounded-xl p-10 text-center">
          <Loader2 className="w-7 h-7 text-orange-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-600">Loading listings...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">We could not load the listings</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-xl p-12 text-center">
          <p className="text-gray-600">Nothing in this section right now.</p>
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <div className="space-y-4">
          {visible.map((book) => (
            <ListingReviewPanel key={book.id} book={book} onAction={refresh} />
          ))}
        </div>
      )}
    </div>
  );
}
