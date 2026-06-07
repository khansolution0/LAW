import mongoose from 'mongoose';
import { mockCollection, getStore } from '../config/mockStore.js';

// --- SCHEMA DEFINITIONS ---

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  cnic: { type: String, required: true },
  mobile: { type: String, required: true },
  role: { type: String, default: 'client' }, // 'client' or 'admin'
}, { timestamps: true });

const FilingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  year: { type: String, required: true },
  personalInfo: {
    fullName: String,
    dob: String,
    cnic: String,
    occupation: String,
    email: String,
    mobile: String,
    nationality: String, // 'Pakistani' | 'Foreigner'
    residentStatus: String, // 'Resident' | 'Non-Resident'
  },
  incomeSources: {
    selectedTypes: [String], // e.g. ['Salary', 'Freelance']
    salary: {
      annualSalary: Number,
      employerTax: Number
    },
    // Other fields can be stored dynamically as an object
    otherDetails: mongoose.Schema.Types.Mixed
  },
  taxCredits: {
    qualifyRebates: String, // 'Yes' | 'No'
    charityCheque: String, // 'Yes' | 'No'
    pensionFund: String, // 'Yes' | 'No'
    tuitionFee: String, // 'Yes' | 'No'
    tuitionCount: Number,
    tuitionFeePerChild: Number
  },
  taxDeductions: {
    selectedTypes: [String], // e.g. ['Bank Transactions', 'Vehicle']
    details: mongoose.Schema.Types.Mixed
  },
  status: { type: String, default: 'Pending' }, // 'Pending' | 'Under Review' | 'Completed'
}, { timestamps: true });

const ServiceSchema = new mongoose.Schema({
  category: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  requirements: { type: String, required: true },
  price: { type: Number, required: true },
  workingDays: { type: Number, required: true }
}, { timestamps: true });

const SlabSchema = new mongoose.Schema({
  year: { type: String, required: true, unique: true },
  rules: [{
    min: Number,
    max: Number,
    baseTax: Number,
    rate: Number
  }]
}, { timestamps: true });

const TestimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  photo: String,
  rating: { type: Number, default: 5 },
  text: { type: String, required: true }
}, { timestamps: true });

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: true },
  photo: String
}, { timestamps: true });

const GallerySchema = new mongoose.Schema({
  url: { type: String, required: true },
  caption: String
}, { timestamps: true });

const PartnerSchema = new mongoose.Schema({
  logoUrl: { type: String, required: true },
  name: String
}, { timestamps: true });

const FaqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true }
}, { timestamps: true });

const SettingsSchema = new mongoose.Schema({
  announcement: String,
  heroTitle: String,
  heroSubtitle: String,
  heroImage: String,
  brandName: String,
  logoUrl: String,
  faviconUrl: String,
  contactPhone: String,
  contactWhatsApp: String,
  contactEmail: String,
  contactAddress: String,
  mapLat: { type: String, default: '31.5204' },
  mapLng: { type: String, default: '74.3587' },
  mapZoom: { type: String, default: '15' },
  secPopularProductsImage: String,
  secTestimonialsImage: String,
  secTeamImage: String,
  secBlogImage: String,
  secGalleryImage: String,
  privacyPolicy: { type: String, default: '' },
  termsConditions: { type: String, default: '' },
  seoTitle: { type: String, default: '' },
  seoDescription: { type: String, default: '' },
  seoKeywords: { type: String, default: '' },
  ogTitle: { type: String, default: '' },
  ogDescription: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  twitterTitle: { type: String, default: '' },
  twitterDescription: { type: String, default: '' },
  twitterImage: { type: String, default: '' },
  canonicalUrl: { type: String, default: '' },
  structuredData: { type: String, default: '' },
  robotsTxt: { type: String, default: 'User-agent: *\nDisallow: /admin\nDisallow: /dashboard' },
  socialLinks: {
    facebook: String,
    youtube: String,
    twitter: String,
    linkedin: String,
    whatsapp: String
  }
}, { timestamps: true });

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  image: String,
  category: { type: String, default: 'Tax Tips' },
  logoUrl: String,
}, { timestamps: true });

// Compile Models
const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
const FilingModel = mongoose.models.Filing || mongoose.model('Filing', FilingSchema);
const ServiceModel = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
const SlabModel = mongoose.models.Slab || mongoose.model('Slab', SlabSchema);
const TestimonialModel = mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
const TeamModel = mongoose.models.Team || mongoose.model('Team', TeamSchema);
const GalleryModel = mongoose.models.Gallery || mongoose.model('Gallery', GallerySchema);
const PartnerModel = mongoose.models.Partner || mongoose.model('Partner', PartnerSchema);
const FaqModel = mongoose.models.Faq || mongoose.model('Faq', FaqSchema);
const SettingsModel = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
const BlogModel = mongoose.models.Blog || mongoose.model('Blog', BlogSchema);

// --- WRAPPERS FOR Live DB OR In-Memory Mock Fallback ---

const getDBState = () => mongoose.connection.readyState === 1;

export const User = {
  find: async (q = {}) => getDBState() ? UserModel.find(q) : mockCollection('users').find(q),
  findOne: async (q = {}) => getDBState() ? UserModel.findOne(q) : mockCollection('users').findOne(q),
  findById: async (id) => getDBState() ? UserModel.findById(id) : mockCollection('users').findById(id),
  create: async (body) => getDBState() ? UserModel.create(body) : mockCollection('users').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? UserModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('users').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? UserModel.findByIdAndDelete(id) : mockCollection('users').findByIdAndDelete(id),
};

export const Filing = {
  find: async (q = {}) => getDBState() ? FilingModel.find(q) : mockCollection('filings').find(q),
  findOne: async (q = {}) => getDBState() ? FilingModel.findOne(q) : mockCollection('filings').findOne(q),
  findById: async (id) => getDBState() ? FilingModel.findById(id) : mockCollection('filings').findById(id),
  create: async (body) => getDBState() ? FilingModel.create(body) : mockCollection('filings').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? FilingModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('filings').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? FilingModel.findByIdAndDelete(id) : mockCollection('filings').findByIdAndDelete(id),
};

export const Service = {
  find: async (q = {}) => getDBState() ? ServiceModel.find(q) : mockCollection('services').find(q),
  findOne: async (q = {}) => getDBState() ? ServiceModel.findOne(q) : mockCollection('services').findOne(q),
  findById: async (id) => getDBState() ? ServiceModel.findById(id) : mockCollection('services').findById(id),
  create: async (body) => getDBState() ? ServiceModel.create(body) : mockCollection('services').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? ServiceModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('services').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? ServiceModel.findByIdAndDelete(id) : mockCollection('services').findByIdAndDelete(id),
};

export const Slab = {
  find: async (q = {}) => getDBState() ? SlabModel.find(q) : mockCollection('slabs').find(q),
  findOne: async (q = {}) => getDBState() ? SlabModel.findOne(q) : mockCollection('slabs').findOne(q),
  findById: async (id) => getDBState() ? SlabModel.findById(id) : mockCollection('slabs').findById(id),
  create: async (body) => getDBState() ? SlabModel.create(body) : mockCollection('slabs').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? SlabModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('slabs').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? SlabModel.findByIdAndDelete(id) : mockCollection('slabs').findByIdAndDelete(id),
};

export const Testimonial = {
  find: async (q = {}) => getDBState() ? TestimonialModel.find(q) : mockCollection('testimonials').find(q),
  findOne: async (q = {}) => getDBState() ? TestimonialModel.findOne(q) : mockCollection('testimonials').findOne(q),
  findById: async (id) => getDBState() ? TestimonialModel.findById(id) : mockCollection('testimonials').findById(id),
  create: async (body) => getDBState() ? TestimonialModel.create(body) : mockCollection('testimonials').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? TestimonialModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('testimonials').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? TestimonialModel.findByIdAndDelete(id) : mockCollection('testimonials').findByIdAndDelete(id),
};

export const Team = {
  find: async (q = {}) => getDBState() ? TeamModel.find(q) : mockCollection('team').find(q),
  findOne: async (q = {}) => getDBState() ? TeamModel.findOne(q) : mockCollection('team').findOne(q),
  findById: async (id) => getDBState() ? TeamModel.findById(id) : mockCollection('team').findById(id),
  create: async (body) => getDBState() ? TeamModel.create(body) : mockCollection('team').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? TeamModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('team').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? TeamModel.findByIdAndDelete(id) : mockCollection('team').findByIdAndDelete(id),
};

export const Gallery = {
  find: async (q = {}) => getDBState() ? GalleryModel.find(q) : mockCollection('gallery').find(q),
  findOne: async (q = {}) => getDBState() ? GalleryModel.findOne(q) : mockCollection('gallery').findOne(q),
  findById: async (id) => getDBState() ? GalleryModel.findById(id) : mockCollection('gallery').findById(id),
  create: async (body) => getDBState() ? GalleryModel.create(body) : mockCollection('gallery').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? GalleryModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('gallery').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? GalleryModel.findByIdAndDelete(id) : mockCollection('gallery').findByIdAndDelete(id),
};

export const Partner = {
  find: async (q = {}) => getDBState() ? PartnerModel.find(q) : mockCollection('partners').find(q),
  findOne: async (q = {}) => getDBState() ? PartnerModel.findOne(q) : mockCollection('partners').findOne(q),
  findById: async (id) => getDBState() ? PartnerModel.findById(id) : mockCollection('partners').findById(id),
  create: async (body) => getDBState() ? PartnerModel.create(body) : mockCollection('partners').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? PartnerModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('partners').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? PartnerModel.findByIdAndDelete(id) : mockCollection('partners').findByIdAndDelete(id),
};

export const Faq = {
  find: async (q = {}) => getDBState() ? FaqModel.find(q) : mockCollection('faqs').find(q),
  findOne: async (q = {}) => getDBState() ? FaqModel.findOne(q) : mockCollection('faqs').findOne(q),
  findById: async (id) => getDBState() ? FaqModel.findById(id) : mockCollection('faqs').findById(id),
  create: async (body) => getDBState() ? FaqModel.create(body) : mockCollection('faqs').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? FaqModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('faqs').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? FaqModel.findByIdAndDelete(id) : mockCollection('faqs').findByIdAndDelete(id),
};

export const Blog = {
  find: async (q = {}) => getDBState() ? BlogModel.find(q) : mockCollection('blogs').find(q),
  findOne: async (q = {}) => getDBState() ? BlogModel.findOne(q) : mockCollection('blogs').findOne(q),
  findById: async (id) => getDBState() ? BlogModel.findById(id) : mockCollection('blogs').findById(id),
  create: async (body) => getDBState() ? BlogModel.create(body) : mockCollection('blogs').create(body),
  findByIdAndUpdate: async (id, update) => getDBState() ? BlogModel.findByIdAndUpdate(id, update, { new: true }) : mockCollection('blogs').findByIdAndUpdate(id, update),
  findByIdAndDelete: async (id) => getDBState() ? BlogModel.findByIdAndDelete(id) : mockCollection('blogs').findByIdAndDelete(id),
};

export const Settings = {
  find: async (q = {}) => {
    if (getDBState()) {
      return SettingsModel.find(q);
    } else {
      return [getStore().settings];
    }
  },
  findOne: async (q = {}) => {
    if (getDBState()) {
      return SettingsModel.findOne(q);
    } else {
      return getStore().settings;
    }
  },
  create: async (body) => {
    if (getDBState()) {
      return SettingsModel.create(body);
    } else {
      getStore().settings = { ...getStore().settings, ...body };
      return getStore().settings;
    }
  },
  findOneAndUpdate: async (q, update) => {
    if (getDBState()) {
      return SettingsModel.findOneAndUpdate(q, update, { new: true, upsert: true });
    } else {
      getStore().settings = { ...getStore().settings, ...update };
      return getStore().settings;
    }
  }
};
