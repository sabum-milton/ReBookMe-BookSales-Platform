import { useState } from 'react';
import { ConsentStep } from './components/ConsentStep';
import { SellerRegistration } from './components/SellerRegistration';
import { PricingInfo } from './components/PricingInfo';
import { ListingRequestForm } from './components/ListingRequestForm';
import { Marketplace } from './components/Marketplace';
import { HomePage } from './components/HomePage';
import { BrandLogo } from './components/BrandLogo';
import { MobileNav, MobileNavButton } from './components/MobileNav';
import { SiteSphereCredit } from './components/SiteSphereCredit';
import { AdminGate } from './components/admin/AdminGate';
import { buildSellingLink } from './lib/whatsapp';
import { Plus, ShieldCheck, ShoppingBag } from 'lucide-react';

type View =
  | 'home'
  | 'consent'
  | 'register'
  | 'pricing'
  | 'listing'
  | 'marketplace'
  | 'admin';

function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const sellingLink = buildSellingLink();

  const openMarketplace = (query = '') => {
    setSearchQuery(query);
    setCurrentView('marketplace');
    setMenuOpen(false);
  };

  const handleRegistrationSuccess = (id: string) => {
    setSellerId(id);
    setCurrentView('listing');
  };

  const handleListingComplete = () => {
    setCurrentView('marketplace');
  };

  const resetToHome = () => {
    setCurrentView('home');
    setSellerId(null);
    setSearchQuery('');
    setMenuOpen(false);
  };

  const isHome = currentView === 'home';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-x-clip">
      <nav
        className={`z-20 ${
          isHome
            ? 'absolute top-0 left-0 right-0 bg-transparent'
            : 'sticky top-0 bg-white shadow-md'
        }`}
      >
        <div className="relative z-40 max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div
            className={`flex items-center justify-between gap-2 ${
              isHome ? 'bg-gray-900/45 backdrop-blur-md rounded-2xl px-3 sm:px-4 py-2' : ''
            }`}
          >
            <button
              onClick={resetToHome}
              className="transition-opacity hover:opacity-80 min-w-0 shrink"
            >
              <BrandLogo surface={isHome ? 'dark' : 'light'} size="lg" />
            </button>

            <div className="hidden md:flex gap-1 sm:gap-3 items-center shrink-0">
              <button
                onClick={() => openMarketplace()}
                aria-label="Browse materials"
                className={`flex items-center gap-2 px-2 sm:px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  isHome ? 'text-white hover:text-orange-300' : 'text-gray-700 hover:text-orange-600'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Browse</span>
              </button>

              <button
                onClick={() => setCurrentView('pricing')}
                className={`px-2 sm:px-4 py-2 rounded-lg text-sm sm:text-base whitespace-nowrap transition-colors ${
                  isHome ? 'text-white hover:text-orange-300' : 'text-gray-700 hover:text-orange-600'
                }`}
              >
                Pricing
              </button>

              <a
                href={sellingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 bg-orange-600 text-white text-sm sm:text-base rounded-lg whitespace-nowrap hover:bg-orange-500 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Sell Materials</span>
              </a>

              <button
                onClick={() => setCurrentView('admin')}
                aria-label="Administrator dashboard"
                title="Administrator dashboard"
                className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                  currentView === 'admin'
                    ? 'text-orange-600'
                    : isHome
                      ? 'text-white hover:text-orange-300'
                      : 'text-gray-500 hover:text-orange-600'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
              </button>
            </div>

            <MobileNavButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
              tone={isHome ? 'dark' : 'light'}
            />
          </div>
        </div>

        <MobileNav
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          currentView={currentView}
          onBrowse={() => openMarketplace()}
          onNavigate={(view) => setCurrentView(view)}
          sellingLink={sellingLink}
          tone={isHome ? 'dark' : 'light'}
        />
      </nav>

      <main className="flex-1">
        {currentView === 'home' && (
          <HomePage
            onSearch={openMarketplace}
            onBrowseBooks={() => openMarketplace()}
          />
        )}

        {currentView === 'marketplace' && <Marketplace initialQuery={searchQuery} />}

        {currentView === 'consent' && (
          <div className="pt-8 sm:pt-12 pb-12 px-4">
            <ConsentStep onAgree={() => setCurrentView('register')} />
          </div>
        )}

        {currentView === 'register' && (
          <div className="pt-8 sm:pt-12 pb-12 px-4">
            <SellerRegistration onSuccess={handleRegistrationSuccess} />
          </div>
        )}

        {currentView === 'listing' && sellerId && (
          <div className="pt-8 sm:pt-12 pb-12 px-4">
            <ListingRequestForm sellerId={sellerId} onSubmitted={handleListingComplete} />
          </div>
        )}

        {currentView === 'admin' && (
          <div className="pt-8 sm:pt-12 pb-12 px-4">
            <AdminGate />
          </div>
        )}

        {currentView === 'pricing' && (
          <div className="pt-8 sm:pt-12 pb-12 px-4">
            <PricingInfo
              onContinue={sellerId ? () => setCurrentView('listing') : undefined}
              onStartForm={() => setCurrentView('consent')}
              standalone={!sellerId}
            />
          </div>
        )}
      </main>

      <footer className="bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="mb-3">
                <BrandLogo surface="dark" />
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                A discovery and trust layer for academic materials. Browse freely, then chat
                directly with the seller on WhatsApp to arrange the exchange.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => openMarketplace()}
                    className="text-sm text-gray-400 hover:text-orange-400 transition-colors"
                  >
                    Browse Materials
                  </button>
                </li>
                <li>
                  <a
                    href={sellingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-400 hover:text-orange-400 transition-colors"
                  >
                    Sell Your Materials
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('pricing')}
                    className="text-sm text-gray-400 hover:text-orange-400 transition-colors"
                  >
                    Pricing &amp; Commission
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-3">About</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                ReBookMe connects students so they can find affordable textbooks, pamphlets, notes,
                lab manuals, and question papers — usually at half the original cost or below.
              </p>
            </div>
          </div>

          <div className="mb-8">
            <SiteSphereCredit />
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-sm text-gray-500">
              ReBookMe — Making education more affordable, one book at a time
            </p>
            <p className="text-sm text-gray-500">A SiteSphere product</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
