import { Info, DollarSign, TrendingDown, CheckCircle, MessageCircle, ClipboardList } from 'lucide-react';
import { COMMISSION_RATE } from '../lib/constants';
import { buildSellingLink } from '../lib/whatsapp';

interface PricingInfoProps {
  onContinue?: () => void;
  onStartForm?: () => void;
  standalone?: boolean;
}

export function PricingInfo({ onContinue, onStartForm, standalone = false }: PricingInfoProps) {
  const sellingLink = buildSellingLink();
  const examplePrice = 1500;
  const commission = examplePrice * COMMISSION_RATE;
  const finalPrice = examplePrice - commission;

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6 sm:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Pricing & Commission</h2>
        <p className="text-gray-600">Understand how our platform fee works</p>
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-8">
        <div className="flex items-start gap-3">
          <Info className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-orange-900 mb-2">Platform Commission</h3>
            <p className="text-orange-800">
              ReBookMe charges a <span className="font-bold">{COMMISSION_RATE * 100}% commission</span> on each
              material sold. This fee covers reviewing and publishing listings, maintaining the
              platform, and supporting buyers and sellers.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <DollarSign className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">You Set the Price</h3>
          <p className="text-gray-600 text-sm">
            Choose your own price for each material based on its condition and market value
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <TrendingDown className="w-12 h-12 text-orange-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">10% Commission</h3>
          <p className="text-gray-600 text-sm">
            We deduct {COMMISSION_RATE * 100}% from your listed price to cover platform costs
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <CheckCircle className="w-12 h-12 text-orange-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">You Receive</h3>
          <p className="text-gray-600 text-sm">
            Get {(1 - COMMISSION_RATE) * 100}% of your listed price when your material sells
          </p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-6 mb-8">
        <h3 className="font-semibold text-gray-900 mb-4 text-center">Pricing Example</h3>
        <div className="max-w-md mx-auto space-y-3">
          <div className="flex justify-between items-center gap-3 py-2 border-b border-gray-300">
            <span className="text-sm sm:text-base text-gray-700">Your Listed Price:</span>
            <span className="font-bold text-gray-900 whitespace-nowrap">{examplePrice.toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between items-center gap-3 py-2 border-b border-gray-300">
            <span className="text-sm sm:text-base text-gray-700">Platform Commission ({COMMISSION_RATE * 100}%):</span>
            <span className="font-bold text-orange-600 whitespace-nowrap">-{commission.toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between items-center gap-3 py-2 bg-green-50 px-4 rounded">
            <span className="text-sm sm:text-base text-gray-900 font-semibold">You Receive:</span>
            <span className="font-bold text-green-600 text-lg sm:text-xl whitespace-nowrap">{finalPrice.toLocaleString()} FCFA</span>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-yellow-800">
          <span className="font-semibold">Note:</span> Price your materials competitively while
          factoring in the {COMMISSION_RATE * 100}% commission so you receive your desired amount.
          Payment, delivery, and pickup are arranged directly between you and the buyer on WhatsApp.
        </p>
      </div>

      {!standalone && onContinue && (
        <button
          onClick={onContinue}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          I Understand, Continue to List Materials
        </button>
      )}

      {standalone && (
        <div className="space-y-3">
          <a
            href={sellingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Message Us on WhatsApp to List Materials
          </a>

          {onStartForm && (
            <button
              onClick={onStartForm}
              className="w-full flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:border-orange-400 hover:text-orange-600 font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              <ClipboardList className="w-5 h-5" />
              Or Submit Your Materials Online
            </button>
          )}
        </div>
      )}
    </div>
  );
}
