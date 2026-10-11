export const ORDINARY_LEVEL_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'Computer Science',
  'Human Biology',
  'Additional Mathematics',
  'Citizenship',
  'History',
  'Literature',
  'Commerce',
  'Economics',
  'Other'
];

export const ADVANCED_LEVEL_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'Computer Science',
  'Economics',
  'Literature',
  'History',
  'Geography',
  'Accounting',
  'Other'
];

export const MATERIAL_TYPES = [
  'Textbook',
  'Academic Book',
  'Pamphlet',
  'Notes',
  'Lab Manual',
  'Question Paper',
  'Other'
] as const;

export const CONDITIONS = ['Like New', 'Good', 'Fair', 'Poor'] as const;

export const DELIVERY_OPTIONS = ['Pickup', 'Delivery', 'Both'] as const;

export const ORDINARY_LEVEL_GRADES = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5'] as const;

export const ADVANCED_LEVEL_GRADES = [
  'Lower Sixth',
  'Upper Sixth',
  'Year 1',
  'Year 2',
  'Year 3+',
] as const;

export const BOOK_IMAGE_BUCKET = 'book-images';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const COMMISSION_RATE = 0.10;

export const PLATFORM_NAME = 'ReBookMe';

export const OWNER_WHATSAPP = '+237674109461';

export const SITE_SPHERE = {
  name: 'SiteSphere',
  url: 'https://sitesphere.org',
  tagline: 'Building AI-powered products and digital solutions for growing businesses.',
};

export type MaterialType = (typeof MATERIAL_TYPES)[number];
export type Condition = (typeof CONDITIONS)[number];
export type DeliveryOption = (typeof DELIVERY_OPTIONS)[number];
