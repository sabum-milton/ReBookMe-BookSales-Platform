import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ORDINARY_LEVEL_SUBJECTS,
  ADVANCED_LEVEL_SUBJECTS,
  ORDINARY_LEVEL_GRADES,
  ADVANCED_LEVEL_GRADES,
  MATERIAL_TYPES,
  CONDITIONS,
} from '../lib/constants';
import { Filter, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { ListingCard } from './ListingCard';
import { MaterialDetail } from './MaterialDetail';
import type { BookWithSeller } from '../lib/types';

interface MarketplaceProps {
  initialQuery?: string;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc';

const selectClass =
  'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white';

export function Marketplace({ initialQuery = '' }: MarketplaceProps) {
  const [listings, setListings] = useState<BookWithSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<BookWithSeller | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState(initialQuery);
  const [materialType, setMaterialType] = useState('all');
  const [level, setLevel] = useState('all');
  const [subject, setSubject] = useState('all');
  const [grade, setGrade] = useState('all');
  const [school, setSchool] = useState('all');
  const [location, setLocation] = useState('all');
  const [condition, setCondition] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<SortOption>('newest');

  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchListings = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('books')
          .select(
            '*, sellers(id, name, phone, whatsapp, current_school, location, is_verified)'
          )
          .eq('status', 'available')
          .eq('listing_status', 'approved')
          .order('created_at', { ascending: false });

        if (fetchError) throw fetchError;
        if (!cancelled) setListings((data as BookWithSeller[]) ?? []);
      } catch (err) {
        console.error('Failed to load listings', err);
        if (!cancelled) {
          setError('We could not load the listings right now. Please try again in a moment.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  // Re-fetch as soon as a moderator approves, rejects, edits or sells a listing.
  useEffect(() => {
    const channel = supabase
      .channel('public:books-catalogue')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'books' },
        () => setReloadToken((token) => token + 1)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const schools = useMemo(() => {
    const values = listings
      .map((listing) => listing.sellers?.current_school)
      .filter((value): value is string => Boolean(value));
    return [...new Set(values)].sort();
  }, [listings]);

  const locations = useMemo(() => {
    const values = listings
      .map((listing) => listing.sellers?.location)
      .filter((value): value is string => Boolean(value));
    return [...new Set(values)].sort();
  }, [listings]);

  const subjects = useMemo(() => {
    if (level === 'ordinary') return ORDINARY_LEVEL_SUBJECTS;
    if (level === 'advanced') return ADVANCED_LEVEL_SUBJECTS;
    return [...new Set([...ORDINARY_LEVEL_SUBJECTS, ...ADVANCED_LEVEL_SUBJECTS])].sort();
  }, [level]);

  const grades = useMemo(() => {
    const present = new Set(
      listings.map((listing) => listing.grade).filter((value): value is string => Boolean(value))
    );
    return [...ORDINARY_LEVEL_GRADES, ...ADVANCED_LEVEL_GRADES].filter((item) =>
      present.has(item)
    );
  }, [listings]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const min = minPrice ? parseFloat(minPrice) : null;
    const max = maxPrice ? parseFloat(maxPrice) : null;

    const results = listings.filter((listing) => {
      if (query) {
        const haystack = [
          listing.title,
          listing.author ?? '',
          listing.subject,
          listing.material_type,
          listing.sellers?.name ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (materialType !== 'all' && listing.material_type !== materialType) return false;
      if (level !== 'all' && listing.level !== level) return false;
      if (subject !== 'all' && listing.subject !== subject) return false;
      if (grade !== 'all' && listing.grade !== grade) return false;
      if (school !== 'all' && listing.sellers?.current_school !== school) return false;
      if (location !== 'all' && listing.sellers?.location !== location) return false;
      if (condition !== 'all' && listing.condition !== condition) return false;

      const price = Number(listing.price);
      if (min !== null && price < min) return false;
      if (max !== null && price > max) return false;

      return true;
    });

    if (sort === 'price-asc') {
      return [...results].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sort === 'price-desc') {
      return [...results].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return results;
  }, [listings, search, materialType, level, subject, grade, school, location, condition, minPrice, maxPrice, sort]);

  const activeFilterCount = [
    materialType !== 'all',
    level !== 'all',
    subject !== 'all',
    grade !== 'all',
    school !== 'all',
    location !== 'all',
    condition !== 'all',
    Boolean(minPrice),
    Boolean(maxPrice),
  ].filter(Boolean).length;

  const clearFilters = () => {
    setMaterialType('all');
    setLevel('all');
    setSubject('all');
    setGrade('all');
    setSchool('all');
    setLocation('all');
    setCondition('all');
    setMinPrice('');
    setMaxPrice('');
  };

  if (selected) {
    return (
      <div className="max-w-7xl mx-auto px-4">
        <MaterialDetail book={selected} onBack={() => setSelected(null)} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          Browse Academic Materials
        </h1>
        <p className="text-gray-600">
          Discover affordable textbooks, pamphlets, notes, and more from students near you.
        </p>
      </div>

      {/* Search and sort bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or subject..."
              className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white md:w-52"
          >
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            onClick={() => setShowFilters((prev) => !prev)}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-white/25 rounded-full px-1.5 text-xs">{activeFilterCount}</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Filter className="w-4 h-4 text-gray-500" />
                Refine your search
              </div>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Material Type</label>
                <select value={materialType} onChange={(e) => setMaterialType(e.target.value)} className={selectClass}>
                  <option value="all">All types</option>
                  {MATERIAL_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Academic Level</label>
                <select
                  value={level}
                  onChange={(e) => {
                    setLevel(e.target.value);
                    setSubject('all');
                    setGrade('all');
                  }}
                  className={selectClass}
                >
                  <option value="all">All levels</option>
                  <option value="ordinary">Ordinary Level</option>
                  <option value="advanced">Advanced Level</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Class / Grade</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value)} className={selectClass}>
                  <option value="all">All classes</option>
                  {grades.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Subject</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className={selectClass}>
                  <option value="all">All subjects</option>
                  {subjects.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Condition</label>
                <select value={condition} onChange={(e) => setCondition(e.target.value)} className={selectClass}>
                  <option value="all">Any condition</option>
                  {CONDITIONS.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {schools.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">School</label>
                  <select value={school} onChange={(e) => setSchool(e.target.value)} className={selectClass}>
                    <option value="all">All schools</option>
                    {schools.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
              )}

              {locations.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Location</label>
                  <select value={location} onChange={(e) => setLocation(e.target.value)} className={selectClass}>
                    <option value="all">All locations</option>
                    {locations.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Min Price (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Any"
                  className={selectClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Max Price (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Any"
                  className={selectClass}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="text-sm text-gray-600 mb-4">
        {loading ? 'Loading listings...' : `${filtered.length} of ${listings.length} listings`}
      </div>

      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-44 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-9 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl">
          <p className="font-medium mb-1">We could not load the listings</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 sm:p-14 text-center">
          <PackageSearch className="w-14 h-14 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No materials found</h3>
          <p className="text-gray-600 mb-5">
            {listings.length === 0
              ? 'No materials are listed yet. Check back soon.'
              : 'Try a different search term or clear some filters.'}
          </p>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((book) => (
            <ListingCard key={book.id} book={book} onView={setSelected} />
          ))}
        </div>
      )}
    </div>
  );
}
