import { useEffect } from 'react';
import { Menu, Plus, ShieldCheck, ShoppingBag, Tag, X } from 'lucide-react';

export type NavView =
  | 'home'
  | 'consent'
  | 'register'
  | 'pricing'
  | 'listing'
  | 'marketplace'
  | 'admin';

type NavTone = 'dark' | 'light';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  currentView: NavView;
  onBrowse: () => void;
  onNavigate: (view: NavView) => void;
  sellingLink: string;
  tone: NavTone;
}

interface MobileNavButtonProps {
  open: boolean;
  onToggle: () => void;
  tone: NavTone;
}

export function MobileNavButton({ open, onToggle, tone }: MobileNavButtonProps) {
  const toneClass =
    tone === 'dark' ? 'text-white hover:bg-white/15' : 'text-gray-700 hover:bg-gray-100';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      aria-controls="mobile-nav-panel"
      className={`md:hidden flex items-center justify-center w-10 h-10 rounded-lg transition-colors ${toneClass}`}
    >
      {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
    </button>
  );
}

export function MobileNav({
  open,
  onClose,
  currentView,
  onBrowse,
  onNavigate,
  sellingLink,
  tone,
}: MobileNavProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) onClose();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [onClose]);

  const itemClass = (active: boolean) =>
    `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium transition-colors ${
      active
        ? 'bg-orange-50 text-orange-700'
        : 'text-gray-800 hover:bg-gray-50 hover:text-orange-600'
    }`;

  const go = (view: NavView) => {
    onNavigate(view);
    onClose();
  };

  return (
    <div className="md:hidden">
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-sm transition-opacity duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
        }`}
      />

      <div
        id="mobile-nav-panel"
        className={`absolute left-0 right-0 top-full z-40 mt-2 origin-top transition-all duration-200 ease-out ${
          open
            ? 'visible translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none invisible -translate-y-2 scale-[0.98] opacity-0'
        }`}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-4">
          <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                onBrowse();
                onClose();
              }}
              className={itemClass(currentView === 'marketplace')}
            >
              <ShoppingBag className="w-5 h-5 flex-shrink-0" />
              Browse Materials
            </button>

            <button
              type="button"
              onClick={() => go('pricing')}
              className={itemClass(currentView === 'pricing')}
            >
              <Tag className="w-5 h-5 flex-shrink-0" />
              Pricing &amp; Commission
            </button>

            <button
              type="button"
              onClick={() => go('admin')}
              className={itemClass(currentView === 'admin')}
            >
              <ShieldCheck className="w-5 h-5 flex-shrink-0" />
              Administrator Dashboard
            </button>

            <a
              href={sellingLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-orange-500"
            >
              <Plus className="w-5 h-5" />
              Sell Your Materials
            </a>

            <p className="px-4 pb-1 pt-3 text-xs text-gray-500">
              {tone === 'dark'
                ? 'Browse freely. No account needed.'
                : 'ReBookMe — affordable academic materials near you.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
