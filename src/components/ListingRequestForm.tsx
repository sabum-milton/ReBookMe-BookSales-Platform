import { useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ORDINARY_LEVEL_SUBJECTS,
  ADVANCED_LEVEL_SUBJECTS,
  ORDINARY_LEVEL_GRADES,
  ADVANCED_LEVEL_GRADES,
  MATERIAL_TYPES,
  CONDITIONS,
  DELIVERY_OPTIONS,
  COMMISSION_RATE,
  MAX_IMAGE_BYTES,
} from '../lib/constants';
import { uploadBookImage, validateImageFile } from '../lib/storage';
import { UserFacingError } from '../lib/errors';
import { BookOpen, CheckCircle, ClipboardList, ImagePlus, Plus, Send, X } from 'lucide-react';
import type { Database } from '../lib/types';

type BookInsert = Database['public']['Tables']['books']['Insert'];
type MaterialType = (typeof MATERIAL_TYPES)[number];
type Condition = (typeof CONDITIONS)[number];
type DeliveryOption = (typeof DELIVERY_OPTIONS)[number];

interface ListingRequestFormProps {
  sellerId: string;
  onSubmitted: () => void;
}

interface MaterialForm {
  title: string;
  author: string;
  edition: string;
  material_type: MaterialType;
  subject: string;
  grade: string;
  level: 'ordinary' | 'advanced';
  condition: Condition;
  delivery_option: DeliveryOption;
  price: string;
  imageFile: File | null;
  imagePreview: string | null;
  additional_info: string;
}

const emptyMaterial = (): MaterialForm => ({
  title: '',
  author: '',
  edition: '',
  material_type: 'Textbook',
  subject: '',
  grade: '',
  level: 'ordinary',
  condition: 'Good',
  delivery_option: 'Pickup',
  price: '',
  imageFile: null,
  imagePreview: null,
  additional_info: '',
});

const inputClass =
  'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent';
const labelClass = 'block text-sm font-medium text-gray-700 mb-2';

export function ListingRequestForm({ sellerId, onSubmitted }: ListingRequestFormProps) {
  const [materials, setMaterials] = useState<MaterialForm[]>([emptyMaterial()]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const addMaterial = () => setMaterials((prev) => [...prev, emptyMaterial()]);

  const removeMaterial = (index: number) => {
    setMaterials((prev) => {
      if (prev.length <= 1) return prev;
      const target = prev[index];
      if (target.imagePreview) URL.revokeObjectURL(target.imagePreview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const updateMaterial = (index: number, patch: Partial<MaterialForm>) => {
    setMaterials((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const getSubjects = (level: 'ordinary' | 'advanced') =>
    level === 'ordinary' ? ORDINARY_LEVEL_SUBJECTS : ADVANCED_LEVEL_SUBJECTS;

  const getGrades = (level: 'ordinary' | 'advanced') =>
    level === 'ordinary' ? ORDINARY_LEVEL_GRADES : ADVANCED_LEVEL_GRADES;

  const calculateFinalPrice = (price: string) => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return 0;
    return numPrice - numPrice * COMMISSION_RATE;
  };

  const handleImageChange = (index: number, file: File | null) => {
    if (!file) return;

    const invalid = validateImageFile(file);
    if (invalid) {
      setError(invalid);
      return;
    }

    setError(null);
    setMaterials((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (item.imagePreview) URL.revokeObjectURL(item.imagePreview);
        return { ...item, imageFile: file, imagePreview: URL.createObjectURL(file) };
      })
    );
  };

  const clearImage = (index: number) => {
    setMaterials((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (item.imagePreview) URL.revokeObjectURL(item.imagePreview);
        return { ...item, imageFile: null, imagePreview: null };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);

    try {
      const missingGrade = materials.findIndex((material) => !material.grade);
      if (missingGrade !== -1) {
        throw new UserFacingError(`Please choose a class or grade for Material ${missingGrade + 1}.`);
      }

      const rows: BookInsert[] = [];

      for (let i = 0; i < materials.length; i += 1) {
        const material = materials[i];
        let imageUrl: string | null = null;

        if (material.imageFile) {
          setStatus(`Uploading photo for material ${i + 1} of ${materials.length}...`);
          imageUrl = await uploadBookImage(material.imageFile, sellerId);
        }

        rows.push({
          seller_id: sellerId,
          title: material.title,
          author: material.author || null,
          edition: material.edition || null,
          subject: material.subject,
          grade: material.grade,
          level: material.level,
          material_type: material.material_type,
          condition: material.condition,
          delivery_option: material.delivery_option,
          price: parseFloat(material.price),
          image_url: imageUrl,
          additional_info: material.additional_info || null,
          listing_status: 'pending',
        });
      }

      setStatus('Saving your submission...');
      const { error: insertError } = await supabase.from('books').insert(rows);
      if (insertError) throw insertError;

      setSubmitted(true);
      onSubmitted();
    } catch (err) {
      if (err instanceof UserFacingError) {
        setError(err.message);
      } else {
        console.error('Listing submission failed', err);
        setError('We could not save your submission right now. Please try again in a moment.');
      }
    } finally {
      setStatus(null);
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-9 h-9 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Request Submitted</h2>
        <p className="text-gray-600 leading-relaxed mb-6">
          Thank you. Our team will review your submission and contact you on WhatsApp to confirm
          the details before your materials go live on the marketplace.
        </p>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-left">
          <p className="text-sm text-orange-800">
            <span className="font-semibold">What happens next:</span> We check the details you
            provided, confirm the price with you, and then publish your listing so students can
            find it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
      <div className="flex items-start sm:items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <ClipboardList className="w-7 h-7 text-orange-600" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">List Your Academic Materials</h2>
          <p className="text-gray-600">
            Tell us what you want to sell. We review every submission before it goes live.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {materials.map((material, index) => (
          <div key={index} className="border border-gray-200 rounded-xl p-4 sm:p-6 relative">
            {materials.length > 1 && (
              <button
                type="button"
                onClick={() => removeMaterial(index)}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-600 transition-colors"
                aria-label="Remove material"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-orange-600" />
              Material {index + 1}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Title *</label>
                <input
                  type="text"
                  required
                  value={material.title}
                  onChange={(e) => updateMaterial(index, { title: e.target.value })}
                  className={inputClass}
                  placeholder="e.g., Advanced Level Physics"
                />
              </div>

              <div>
                <label className={labelClass}>Material Type *</label>
                <select
                  required
                  value={material.material_type}
                  onChange={(e) =>
                    updateMaterial(index, { material_type: e.target.value as MaterialType })
                  }
                  className={inputClass}
                >
                  {MATERIAL_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Condition *</label>
                <select
                  required
                  value={material.condition}
                  onChange={(e) =>
                    updateMaterial(index, { condition: e.target.value as Condition })
                  }
                  className={inputClass}
                >
                  {CONDITIONS.map((condition) => (
                    <option key={condition} value={condition}>{condition}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Author</label>
                <input
                  type="text"
                  value={material.author}
                  onChange={(e) => updateMaterial(index, { author: e.target.value })}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className={labelClass}>Edition</label>
                <input
                  type="text"
                  value={material.edition}
                  onChange={(e) => updateMaterial(index, { edition: e.target.value })}
                  className={inputClass}
                  placeholder="Optional, e.g. 3rd Edition"
                />
              </div>

              <div>
                <label className={labelClass}>Academic Level *</label>
                <select
                  required
                  value={material.level}
                  onChange={(e) =>
                    updateMaterial(index, {
                      level: e.target.value as 'ordinary' | 'advanced',
                      subject: '',
                      grade: '',
                    })
                  }
                  className={inputClass}
                >
                  <option value="ordinary">Ordinary Level</option>
                  <option value="advanced">Advanced Level</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Class / Grade *</label>
                <select
                  required
                  value={material.grade}
                  onChange={(e) => updateMaterial(index, { grade: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select a class</option>
                  {getGrades(material.level).map((grade) => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Subject *</label>
                <select
                  required
                  value={material.subject}
                  onChange={(e) => updateMaterial(index, { subject: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select a subject</option>
                  {getSubjects(material.level).map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Delivery or Pickup *</label>
                <select
                  required
                  value={material.delivery_option}
                  onChange={(e) =>
                    updateMaterial(index, { delivery_option: e.target.value as DeliveryOption })
                  }
                  className={inputClass}
                >
                  {DELIVERY_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Expected Price (FCFA) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={material.price}
                  onChange={(e) => updateMaterial(index, { price: e.target.value })}
                  className={inputClass}
                  placeholder="1500"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Photo of the Material</label>

                {material.imagePreview ? (
                  <div className="flex items-center gap-4 border border-gray-200 rounded-lg p-3">
                    <img
                      src={material.imagePreview}
                      alt="Selected material"
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {material.imageFile?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {material.imageFile
                          ? `${(material.imageFile.size / 1024).toFixed(0)} KB`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => clearImage(index)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      aria-label="Remove photo"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg py-6 cursor-pointer hover:border-orange-500 hover:bg-orange-50/40 transition-colors">
                    <ImagePlus className="w-7 h-7 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">
                      Click to upload a photo
                    </span>
                    <span className="text-xs text-gray-500">
                      JPEG, PNG, WebP or GIF up to {MAX_IMAGE_BYTES / 1024 / 1024} MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => handleImageChange(index, e.target.files?.[0] ?? null)}
                    />
                  </label>
                )}
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Additional Information</label>
                <textarea
                  rows={3}
                  value={material.additional_info}
                  onChange={(e) => updateMaterial(index, { additional_info: e.target.value })}
                  className={inputClass}
                  placeholder="Anything else a buyer should know (optional)"
                />
              </div>

              {material.price && (
                <div className="md:col-span-2 text-sm bg-gray-50 p-3 rounded-lg">
                  <div className="flex justify-between text-gray-600">
                    <span>Platform commission ({COMMISSION_RATE * 100}%):</span>
                    <span>-{(parseFloat(material.price) * COMMISSION_RATE).toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between font-semibold text-green-600 mt-1">
                    <span>You'll receive:</span>
                    <span>{calculateFinalPrice(material.price).toLocaleString()} FCFA</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addMaterial}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-600 hover:border-orange-500 hover:text-orange-600 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Another Material
        </button>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
          {loading
            ? status ?? 'Submitting...'
            : `Submit ${materials.length} Request${materials.length > 1 ? 's' : ''} for Review`}
        </button>
      </form>
    </div>
  );
}
