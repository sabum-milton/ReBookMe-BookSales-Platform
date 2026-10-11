import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle,
  ClipboardCheck,
  ImageOff,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Tag,
  User,
} from 'lucide-react';
import { buildListingMessage, buildWhatsAppLink } from '../lib/whatsapp';
import type { BookWithSeller } from '../lib/types';

interface MaterialDetailProps {
  book: BookWithSeller;
  onBack: () => void;
}

export function MaterialDetail({ book, onBack }: MaterialDetailProps) {
  const seller = book.sellers;
  const contactNumber = seller?.whatsapp || seller?.phone || null;
  const whatsappLink = buildWhatsAppLink(contactNumber, buildListingMessage(book.title));

  const trustIndicators = [
    {
      icon: ShieldCheck,
      label: seller?.is_verified ? 'Verified seller' : 'Seller registered on the platform',
      met: Boolean(seller?.is_verified),
    },
    {
      icon: User,
      label: 'Seller has provided required contact information',
      met: Boolean(seller?.phone),
    },
    {
      icon: ClipboardCheck,
      label: 'Listing reviewed by ReBookMe',
      met: true,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 font-medium mb-5 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to marketplace
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="relative h-72 md:h-full min-h-[18rem] bg-gray-100 flex items-center justify-center">
            {book.image_url ? (
              <img
                src={book.image_url}
                alt={book.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-gray-400">
                <ImageOff className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">No photo provided</p>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                {book.material_type}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  book.level === 'ordinary'
                    ? 'bg-orange-50 text-orange-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {book.level === 'ordinary' ? 'Ordinary Level' : 'Advanced Level'}
              </span>
              <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                {book.condition}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{book.title}</h1>

            <div className="text-2xl sm:text-3xl font-bold text-green-600 mb-6">
              {Number(book.price).toLocaleString()} FCFA
            </div>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-gray-500">Subject</div>
                  <div className="font-medium text-gray-900">{book.subject}</div>
                </div>
              </div>

              {book.author && (
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-gray-500">Author</div>
                    <div className="font-medium text-gray-900">{book.author}</div>
                  </div>
                </div>
              )}

              {book.edition && (
                <div className="flex items-start gap-3">
                  <Tag className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-gray-500">Edition</div>
                    <div className="font-medium text-gray-900">{book.edition}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-gray-500">Delivery or Pickup</div>
                  <div className="font-medium text-gray-900">{book.delivery_option}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-gray-500">Seller Location</div>
                  <div className="font-medium text-gray-900">
                    {seller?.location || 'Not provided'}
                  </div>
                </div>
              </div>

              {seller?.current_school && (
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-gray-500">School</div>
                    <div className="font-medium text-gray-900">{seller.current_school}</div>
                  </div>
                </div>
              )}
            </div>

            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-all transform hover:scale-[1.02] shadow-md"
              >
                <MessageCircle className="w-5 h-5" />
                Contact Seller on WhatsApp
              </a>
            ) : (
              <div className="bg-gray-50 border border-gray-200 text-gray-600 text-sm px-4 py-3 rounded-lg">
                This seller has not provided a contact number yet.
              </div>
            )}

            <p className="text-xs text-gray-500 mt-3 text-center">
              You will be taken to WhatsApp to agree on price, payment, and pickup directly with the
              seller.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-100 p-6 sm:p-8 bg-gray-50">
          <h2 className="font-semibold text-gray-900 mb-4">Trust Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {trustIndicators.map((indicator, index) => {
              const Icon = indicator.icon;
              return (
                <div
                  key={index}
                  className={`flex items-start gap-3 rounded-lg p-4 border ${
                    indicator.met
                      ? 'bg-white border-green-200'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      indicator.met ? 'text-green-600' : 'text-gray-400'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{indicator.label}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {indicator.met ? 'Confirmed' : 'Not confirmed'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {book.additional_info && (
            <div className="mt-6 bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-orange-600" />
                <h3 className="font-semibold text-gray-900 text-sm">Seller's Notes</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{book.additional_info}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
