import { useState } from 'react';
import {
  ADVANCED_LEVEL_GRADES,
  ADVANCED_LEVEL_SUBJECTS,
  COMMISSION_RATE,
  CONDITIONS,
  MATERIAL_TYPES,
  ORDINARY_LEVEL_GRADES,
  ORDINARY_LEVEL_SUBJECTS,
} from '../../lib/constants';
import { approveListing, rejectListing, saveListingEdits, setListingSold } from '../../lib/admin';
import { BookOpen, Check, Loader2, X } from 'lucide-react';
import type { BookForReview } from '../../lib/types';

interface ListingReviewPanelProps {
  book: BookForReview;
  onAction: () => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent';
const labelClass = 'block text-xs font-medium text-gray-600 mb-1.5';

export function ListingReviewPanel({ book, onAction }: ListingReviewPanelProps) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author ?? '');
  const [subject, setSubject] = useState(book.subject);
  const [grade, setGrade] = useState(book.grade ?? '');
  const [level, setLevel] = useState<'ordinary' | 'advanced'>(book.level);
  const [condition, setCondition] = useState(book.condition);
  const [materialType, setMaterialType] = useState(book.material_type);
  const [price, setPrice] = useState(String(book.price));
  const [rejectionReason, setRejectionReason] = useState('');

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      onAction();
    } catch (err) {
      console.error('Review action failed', err);
      setError('The change could not be saved. Please try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = () =>
    run(async () => {
      const parsedPrice = parseFloat(price);
      if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
        throw new Error('Please enter a price greater than zero.');
      }

      await saveListingEdits(book.id, {
        title: title.trim(),
        author: author.trim() || null,
        subject,
        grade: grade || null,
        level,
        condition,
        material_type: materialType,
        price: parsedPrice,
      });
      setEditing(false);
    });

  const grades = level === 'ordinary' ? ORDINARY_LEVEL_GRADES : ADVANCED_LEVEL_GRADES;
  const subjects = level === 'ordinary' ? ORDINARY_LEVEL_SUBJECTS : ADVANCED_LEVEL_SUBJECTS;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <div className="flex flex-col sm:flex-row gap-4 p-4">
        <div className="w-full sm:w-28 h-44 sm:h-28 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
          {book.image_url ? (
            <img src={book.image_url} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <BookOpen className="w-7 h-7 text-gray-300" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <h3 className="font-semibold text-gray-900">{book.title}</h3>
            {book.status === 'sold' && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                Sold
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 mb-2">
            {[book.subject, book.grade, book.level === 'ordinary' ? 'O-Level' : 'A-Level']
              .filter(Boolean)
              .join(' · ')}
          </p>

          <p className="text-sm text-gray-500 mb-1">
            {Number(book.price).toLocaleString()} FCFA · {book.condition} · {book.material_type}
            {book.author ? ` · ${book.author}` : ''}
          </p>

          <p className="text-xs text-gray-500">
            Seller: {book.sellers?.name ?? 'Unknown'} · {book.sellers?.whatsapp ?? book.sellers?.phone ?? 'no number'}
            {book.sellers?.location ? ` · ${book.sellers.location}` : ''}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Submitted {new Date(book.created_at).toLocaleDateString()}
          </p>

          {book.rejection_reason && (
            <p className="text-xs text-red-600 mt-2">Reason given: {book.rejection_reason}</p>
          )}
        </div>
      </div>

      {editing && (
        <div className="border-t border-gray-100 p-4 bg-gray-50">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelClass}>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Author</label>
              <input value={author} onChange={(e) => setAuthor(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Material Type</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                className={inputClass}
              >
                {MATERIAL_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className={inputClass}
              >
                {CONDITIONS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Academic Level</label>
              <select
                value={level}
                onChange={(e) => {
                  const next = e.target.value as 'ordinary' | 'advanced';
                  setLevel(next);
                  setGrade('');
                  setSubject('');
                }}
                className={inputClass}
              >
                <option value="ordinary">Ordinary Level</option>
                <option value="advanced">Advanced Level</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Class / Grade</label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass}>
                <option value="">Not set</option>
                {grades.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Subject</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass}>
                <option value="">Select a subject</option>
                {subjects.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Price (FCFA)</label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              onClick={handleSave}
              disabled={busy}
              className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save changes
            </button>
            <button
              onClick={() => setEditing(false)}
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
            <span className="text-xs text-gray-500">
              Seller keeps {(100 - COMMISSION_RATE * 100).toFixed(0)}% of the new price.
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="px-4 pb-2">
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-lg">
            {error}
          </div>
        </div>
      )}

      <div className="border-t border-gray-100 p-4 flex flex-wrap items-center gap-2">
        {book.listing_status !== 'approved' && (
          <button
            onClick={() => run(() => approveListing(book.id))}
            disabled={busy}
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            Approve
          </button>
        )}

        {book.listing_status !== 'rejected' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full sm:w-56 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            <button
              onClick={() => run(() => rejectListing(book.id, rejectionReason))}
              disabled={busy}
              className="inline-flex items-center gap-2 border border-red-300 text-red-700 hover:bg-red-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              Reject
            </button>
          </div>
        )}

        <button
          onClick={() => setEditing((prev) => !prev)}
          className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {editing ? 'Close editor' : 'Edit listing'}
        </button>

        {book.listing_status === 'approved' && (
          <button
            onClick={() => run(() => setListingSold(book.id, book.status !== 'sold'))}
            disabled={busy}
            className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            {book.status === 'sold' ? 'Mark available' : 'Mark as sold'}
          </button>
        )}

        {busy && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
      </div>
    </div>
  );
}
