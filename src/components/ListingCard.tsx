import { BookOpen, ImageOff, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildListingMessage, buildWhatsAppLink } from '../lib/whatsapp';
import type { BookWithSeller } from '../lib/types';

interface ListingCardProps {
  book: BookWithSeller;
  onView: (book: BookWithSeller) => void;
}

export function ListingCard({ book, onView }: ListingCardProps) {
  const seller = book.sellers;
  const contactNumber = seller?.whatsapp || seller?.phone || null;
  const whatsappLink = buildWhatsAppLink(contactNumber, buildListingMessage(book.title));

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300 flex flex-col">
      <button
        onClick={() => onView(book)}
        className="relative h-44 bg-gray-100 flex items-center justify-center overflow-hidden group"
        aria-label={`View details for ${book.title}`}
      >
        {book.image_url ? (
          <img
            src={book.image_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <ImageOff className="w-10 h-10 text-gray-300" />
        )}

        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
          {book.material_type}
        </span>

        {seller?.is_verified && (
          <span className="absolute top-3 right-3 flex items-center gap-1 bg-green-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified
          </span>
        )}
      </button>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded ${
              book.level === 'ordinary'
                ? 'bg-orange-100 text-orange-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {book.level === 'ordinary' ? 'O-Level' : 'A-Level'}
          </span>
          <span className="text-xs text-gray-500">{book.condition}</span>
        </div>

        <button
          onClick={() => onView(book)}
          className="text-left font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-orange-600 transition-colors"
        >
          {book.title}
        </button>

        <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-1">
          <BookOpen className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{book.subject}</span>
        </div>

        {seller?.location && (
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-3">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{seller.location}</span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">Price</span>
            <span className="text-lg font-bold text-green-600">
              {Number(book.price).toLocaleString()} FCFA
            </span>
          </div>

          {whatsappLink ? (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Contact on WhatsApp
            </a>
          ) : (
            <button
              onClick={() => onView(book)}
              className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-500 text-sm font-semibold py-2.5 px-4 rounded-lg cursor-not-allowed"
              disabled
            >
              Contact unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
