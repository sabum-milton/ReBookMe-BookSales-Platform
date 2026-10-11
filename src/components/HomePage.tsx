import { useState } from 'react';
import {
  Plus,
  ShoppingBag,
  TrendingDown,
  ShieldCheck,
  Users,
  BookMarked,
  ArrowRight,
  Wallet,
  Search,
  MessageCircle,
  ClipboardCheck,
  PackageSearch,
} from 'lucide-react';
import { buildSellingLink } from '../lib/whatsapp';

interface HomePageProps {
  onSearch: (query: string) => void;
  onBrowseBooks: () => void;
}

const heroImage =
  'https://images.pexels.com/photos/34526425/pexels-photo-34526425.jpeg?auto=compress&cs=tinysrgb&w=1600';

const stats = [
  { icon: TrendingDown, value: 'Up to 50% Off', label: 'Original textbook prices' },
  { icon: MessageCircle, value: 'Direct on WhatsApp', label: 'Chat with the seller yourself' },
  { icon: BookMarked, value: 'Every Material Type', label: 'Textbooks, notes, pamphlets and more' },
];

const steps = [
  {
    icon: Search,
    title: 'Search & Discover',
    description:
      'Find textbooks, pamphlets, notes, lab manuals, and question papers from students near you. No account needed to browse.',
  },
  {
    icon: MessageCircle,
    title: 'Contact on WhatsApp',
    description:
      'Tap the contact button on any listing and go straight to WhatsApp to agree on price, payment, and pickup.',
  },
  {
    icon: Wallet,
    title: 'Sell Your Materials',
    description:
      'Send us a message on WhatsApp. We review your materials and publish them so students can find them.',
  },
];

const benefits = [
  {
    icon: TrendingDown,
    title: 'Affordable',
    description: 'Buy used academic materials at half the original price or even less.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted Listings',
    description: 'Every listing is reviewed before it goes live. No random or fake posts.',
  },
  {
    icon: PackageSearch,
    title: 'Everything Academic',
    description: 'Textbooks, academic books, pamphlets, notes, lab manuals, and question papers.',
  },
  {
    icon: Users,
    title: 'Student to Student',
    description: 'Deal directly with fellow students from your school or nearby.',
  },
];

const materialTypes = [
  'Textbooks',
  'Academic Books',
  'Pamphlets',
  'Notes',
  'Lab Manuals',
  'Question Papers',
];

const studentPhotos = [
  {
    src: 'https://images.pexels.com/photos/34526421/pexels-photo-34526421.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Students reading textbooks together at school',
    caption: 'Students sharing materials',
  },
  {
    src: 'https://images.pexels.com/photos/5896578/pexels-photo-5896578.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Pupils preparing for a test with their textbooks',
    caption: 'Preparing for exams together',
  },
  {
    src: 'https://images.pexels.com/photos/14071972/pexels-photo-14071972.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Two students seated near books in a classroom',
    caption: 'Every subject, every level',
  },
];

export function HomePage({ onSearch, onBrowseBooks }: HomePageProps) {
  const [query, setQuery] = useState('');
  const sellingLink = buildSellingLink();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Students reading a book together"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/88 via-gray-900/75 to-gray-900/90" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 pt-32 pb-16 sm:pt-40 sm:pb-20 md:pt-44 md:pb-28 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5">
            Find Affordable Academic Materials Near You
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-gray-200 mb-8 leading-relaxed max-w-2xl mx-auto">
            Discover textbooks, pamphlets, notes, lab manuals, and question papers from other
            students. Browse freely, then chat directly with the seller on WhatsApp.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex flex-col sm:flex-row gap-3 bg-white/95 backdrop-blur-sm p-2 rounded-xl shadow-2xl max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search a title, subject, or author..."
                  className="w-full pl-11 pr-4 py-3.5 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-7 py-3.5 rounded-lg transition-colors"
              >
                <Search className="w-5 h-5" />
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onBrowseBooks}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              Browse All Materials
            </button>
            <a
              href={sellingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Sell Your Materials
            </a>
          </div>
        </div>
      </section>

      {/* Material types strip */}
      <section className="bg-orange-600">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <span className="text-sm font-semibold text-orange-100">We cover:</span>
            {materialTypes.map((type) => (
              <span key={type} className="text-sm font-medium text-white/90">
                {type}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-800">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="flex items-center gap-4 py-6 md:py-8 px-4 md:px-8">
                  <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Students */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              From Students, For Students
            </h2>
            <p className="text-base sm:text-lg text-gray-600">
              ReBookMe is built around real students passing on the materials they no longer need.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {studentPhotos.map((photo, index) => (
              <figure
                key={photo.src}
                className={`group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 ${
                  index === 2 ? 'col-span-2 md:col-span-1' : ''
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-44 sm:h-64 md:h-72 object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/85 via-gray-900/15 to-transparent" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-sm sm:text-base text-white font-semibold">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">How It Works</h2>
            <p className="text-base sm:text-lg text-gray-600">
              Browsing is always free. No account required to look around.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 hover:shadow-lg hover:border-orange-200 transition-all duration-300"
                >
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-4xl font-bold text-gray-200">0{index + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={onBrowseBooks}
              className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold transition-colors group"
            >
              Start Browsing
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Why ReBookMe */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">Why ReBookMe</h2>
            <p className="text-base sm:text-lg text-gray-600">Making education more affordable, one book at a time</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl border border-gray-100 hover:shadow-lg hover:border-orange-200 transition-all duration-300"
                >
                  <div className="w-14 h-14 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Icon className="w-7 h-7 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{benefit.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 sm:mt-14 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-6 sm:p-8 md:p-12 border border-orange-100">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                  Have materials sitting unused?
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Turn your old textbooks, notes, and pamphlets into money. Message us on WhatsApp
                  and we will publish them so other students can find them.
                </p>
                <a
                  href={sellingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3 rounded-lg transition-all transform hover:scale-105 shadow-md"
                >
                  <ClipboardCheck className="w-5 h-5" />
                  List Your Materials
                </a>
              </div>
              <div className="flex justify-center">
                <img
                  src="https://images.pexels.com/photos/6344233/pexels-photo-6344233.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Students studying a large book together"
                  className="rounded-xl shadow-lg w-full max-w-md object-cover object-center h-56 sm:h-64 md:h-72"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
