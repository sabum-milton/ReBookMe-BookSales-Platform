import { Globe } from 'lucide-react';
import { SITE_SPHERE } from '../lib/constants';

const SITE_SPHERE_BANNER_LOGO_SRC = '/sitesphere_banner_logo.png';

export function SiteSphereCredit() {
  return (
    <div className="bg-gray-950/60 border border-gray-800 rounded-2xl p-6 md:p-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start gap-4 min-w-0">
          <img
            src={SITE_SPHERE_BANNER_LOGO_SRC}
            alt="SiteSphere — Empowering Earners, Elevating Entrepreneurial Success"
            className="w-full max-w-[220px] sm:max-w-[260px] sm:h-20 md:h-24 h-auto object-contain rounded-xl bg-white p-2 shadow-md flex-shrink-0"
          />
          <div className="min-w-0">
            <span className="inline-block text-xs font-semibold text-orange-400 bg-orange-500/15 border border-orange-500/30 rounded-full px-2.5 py-0.5 mb-1">
              Parent Company
            </span>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xl">
              ReBookMe is a {SITE_SPHERE.name} product.
            </p>
          </div>
          <p className="sr-only">
            {SITE_SPHERE.tagline} ReBookMe is a {SITE_SPHERE.name} product.
          </p>
        </div>

        <a
          href={SITE_SPHERE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors flex-shrink-0"
        >
          <Globe className="w-4 h-4" />
          Visit sitesphere.org
        </a>
      </div>
    </div>
  );
}
