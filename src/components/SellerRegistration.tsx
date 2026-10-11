import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/types';
import { MapPin, MessageCircle, School } from 'lucide-react';

type SellerInsert = Database['public']['Tables']['sellers']['Insert'];

interface SellerRegistrationProps {
  onSuccess: (sellerId: string) => void;
}

export function SellerRegistration({ onSuccess }: SellerRegistrationProps) {
  const [formData, setFormData] = useState<SellerInsert>({
    name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    previous_school: '',
    current_school: '',
    location: '',
    whatsapp: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: rpcError } = await supabase.rpc('register_seller', {
        p_name: formData.name,
        p_email: formData.email,
        p_phone: formData.phone,
        p_date_of_birth: formData.date_of_birth,
        p_previous_school: formData.previous_school || null,
        p_current_school: formData.current_school || null,
        p_location: formData.location || null,
        p_whatsapp: formData.whatsapp || null,
      });

      if (rpcError) throw rpcError;
      if (data) {
        onSuccess(data);
      }
    } catch (err) {
      console.error('Seller registration failed', err);
      setError('We could not save your details right now. Please check your information and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6 sm:p-8">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Your Details</h2>
      <p className="text-gray-600 mb-6">
        Tell us who you are so buyers can reach you. Browsing is always free — this is only needed
        when you want to list materials.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Milton Mbah"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Telephone Number *
          </label>
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="+237 674109461"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <MessageCircle className="w-4 h-4 text-green-600" />
            WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={formData.whatsapp || ''}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="+237 674109461"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            This is the number buyers will use to contact you about your listings.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth *
          </label>
          <input
            type="date"
            required
            value={formData.date_of_birth}
            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Previous School (Optional)
          </label>
          <input
            type="text"
            value={formData.previous_school || ''}
            onChange={(e) => setFormData({ ...formData, previous_school: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Saint Marcellin"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <School className="w-4 h-4 text-gray-400" />
            Current School (Optional)
          </label>
          <input
            type="text"
            value={formData.current_school || ''}
            onChange={(e) => setFormData({ ...formData, current_school: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="e.g., University of Bamenda"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 text-orange-500" />
            Location (General Area) *
          </label>
          <input
            type="text"
            required
            value={formData.location || ''}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="e.g., Bamenda Central Market, Main Entrance"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            A general area such as a town or neighborhood — buyers will see this on your listings.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : 'Continue to List Materials'}
        </button>
      </form>
    </div>
  );
}
