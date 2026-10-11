import { useState } from 'react';
import {
  Shield,
  User,
  Calendar,
  School,
  MapPin,
  CheckCircle,
  ChevronRight,
  BookOpen,
  MessageCircle,
} from 'lucide-react';

interface ConsentStepProps {
  onAgree: () => void;
}

const dataItems = [
  {
    icon: User,
    title: 'Full Name',
    description: 'So buyers and our team can identify you during transactions.',
  },
  {
    icon: Calendar,
    title: 'Date of Birth',
    description: 'To verify you are a student and ensure platform safety.',
  },
  {
    icon: School,
    title: 'Previous School',
    description: 'To help validate your academic background (optional).',
  },
  {
    icon: School,
    title: 'Current School',
    description: 'To connect you with nearby buyers from your institution (optional).',
  },
  {
    icon: MapPin,
    title: 'Location',
    description: 'The meeting point where the sale of your book, pamphlet, or paper will take place.',
  },
  {
    icon: User,
    title: 'Email & Phone',
    description: 'So we can verify your account and reach you about your listings.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Number',
    description: 'So interested buyers can contact you directly to arrange the exchange.',
  },
];

export function ConsentStep({ onAgree }: ConsentStepProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
        <div className="flex items-start sm:items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="w-7 h-7 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Before You Begin</h2>
            <p className="text-gray-600">Please review the information we collect from sellers</p>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-5 mb-6">
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-800">
              To list academic materials on ReBookMe, we need to collect some personal information
              from you. Buyers browse freely and then contact you directly on WhatsApp — ReBookMe
              does not handle payments or delivery, so we only need enough information to review
              your submission and let students reach you. Please review the details below carefully.
            </p>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-4">Information We Will Collect</h3>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {dataItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-start gap-3 border border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{item.title}</h4>
                  <p className="text-sm text-gray-600 mt-0.5">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 mb-6">
          <p className="text-sm text-gray-700 mb-3">
            <span className="font-semibold">How we use your information:</span> Your details are used
            solely to review your submissions and let interested students reach you. We do not sell
            or share your personal data with third parties. Your location and WhatsApp number are
            shown to buyers so they know where to meet and how to reach you.
          </p>
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Please note:</span> Every listing is reviewed before it
            goes live. ReBookMe is a discovery platform — the actual exchange, payment, delivery,
            and pickup are arranged directly between you and the buyer on WhatsApp.
          </p>
        </div>

        <label className="flex items-start gap-3 cursor-pointer mb-6 group">
          <div className="relative flex-shrink-0 mt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-6 h-6 rounded border-2 border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
            />
            {agreed && (
              <CheckCircle className="w-6 h-6 text-orange-600 absolute top-0 left-0 pointer-events-none" />
            )}
          </div>
          <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
            I have read and understood the information above. I agree to share my personal details
            (name, date of birth, previous school, current school, location, email, phone number,
            and WhatsApp number) with ReBookMe for the purpose of listing academic materials on
            this platform.
          </span>
        </label>

        <button
          onClick={onAgree}
          disabled={!agreed}
          className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-orange-600"
        >
          I Agree, Continue
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
