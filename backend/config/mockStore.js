import fs from 'fs';
import path from 'path';

// Memory arrays for collections
const store = {
  users: [
    {
      _id: 'admin-id-123',
      name: 'Digitax Admin',
      email: 'admin@digitax.com',
      password: '$2a$10$iOoSR9T6i6lN6NeWulii/ec/ZQyG800Rd6q5B9ShuNVBWSxi63f0C', // admin123
      cnic: '00000-0000000-0',
      mobile: '0300-1234567',
      role: 'admin'
    },
    {
      _id: 'client-id-123',
      name: 'Muhammad Ali',
      email: 'client@digitax.com',
      password: '$2a$10$iOoSR9T6i6lN6NeWulii/ec/ZQyG800Rd6q5B9ShuNVBWSxi63f0C', // admin123
      cnic: '35201-1234567-1',
      mobile: '0321-7654321',
      role: 'client'
    }
  ],
  filings: [],
  services: [
    {
      _id: 'svc-1',
      category: 'Income Tax Return',
      name: 'Salaried Person Tax Return',
      description: 'Complete professional filing of annual income tax return for salaried individuals, declaring salary income, bank taxes, utilities, and assets.',
      requirements: 'Salary slip/annual certificate, bank tax certificate (if any), electricity bill, active mobile number.',
      price: 1500,
      workingDays: 2
    },
    {
      _id: 'svc-2',
      category: 'Income Tax Return',
      name: 'Freelancer / IT Professional Tax Return',
      description: 'Tax filing tailored for IT consultants, software engineers, and digital marketers declaring export remittances or local income.',
      requirements: 'FBR NTN details, bank statement showing remittances, certificate of export registration (if any).',
      price: 2500,
      workingDays: 3
    },
    {
      _id: 'svc-3',
      category: 'GST Registration',
      name: 'Sales Tax Registration (GST/FBR)',
      description: 'Obtain FBR Sales Tax Registration Number (STRN) for goods or service sectors (PRA, SRB, etc.).',
      requirements: 'NTN profile, bank account certificate, business utility bill, rent agreement/ownership document.',
      price: 8500,
      workingDays: 7
    },
    {
      _id: 'svc-4',
      category: 'Company Registration',
      name: 'SECP Private Limited Company Registration',
      description: 'Incorporation of Private Limited Company under SECP. Includes name reservation, digital certificates, Articles & Memorandum of Association.',
      requirements: 'CNIC copies of all directors (minimum 2), business address proof, proposed names.',
      price: 18000,
      workingDays: 10
    }
  ],
  slabs: [
    // We will populate standard slabs for each tax year from 2017-2018 through 2025-2026.
    // Each slab contains the annual salary bracket limits and the calculation rules.
    {
      _id: 'slab-17-18',
      year: '2017-2018',
      rules: [
        { min: 0, max: 400000, baseTax: 0, rate: 0 },
        { min: 400000, max: 800000, baseTax: 0, rate: 2 },
        { min: 800000, max: 1200000, baseTax: 8000, rate: 5 },
        { min: 1200000, max: 2500000, baseTax: 28000, rate: 10 },
        { min: 2500000, max: 4000000, baseTax: 158000, rate: 15 },
        { min: 4000000, max: 999999999, baseTax: 383000, rate: 20 }
      ]
    },
    {
      _id: 'slab-18-19',
      year: '2018-2019',
      rules: [
        { min: 0, max: 400000, baseTax: 0, rate: 0 },
        { min: 400000, max: 800000, baseTax: 0, rate: 2 },
        { min: 800000, max: 1200000, baseTax: 8000, rate: 5 },
        { min: 1200000, max: 2500000, baseTax: 28000, rate: 10 },
        { min: 2500000, max: 4000000, baseTax: 158000, rate: 15 },
        { min: 4000000, max: 999999999, baseTax: 383000, rate: 20 }
      ]
    },
    {
      _id: 'slab-19-20',
      year: '2019-2020',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
        { min: 1200000, max: 1800000, baseTax: 30000, rate: 10 },
        { min: 1800000, max: 2500000, baseTax: 90000, rate: 15 },
        { min: 2500000, max: 3500000, baseTax: 195000, rate: 17.5 },
        { min: 3500000, max: 5000000, baseTax: 370000, rate: 20 },
        { min: 5000000, max: 8000000, baseTax: 670000, rate: 22.5 },
        { min: 8000000, max: 12000000, baseTax: 1345000, rate: 25 },
        { min: 12000000, max: 30000000, baseTax: 2345000, rate: 27.5 },
        { min: 30000000, max: 75000000, baseTax: 7295000, rate: 30 },
        { min: 75000000, max: 999999999, baseTax: 20795000, rate: 35 }
      ]
    },
    {
      _id: 'slab-20-21',
      year: '2020-2021',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
        { min: 1200000, max: 1800000, baseTax: 30000, rate: 10 },
        { min: 1800000, max: 2500000, baseTax: 90000, rate: 15 },
        { min: 2500000, max: 3500000, baseTax: 195000, rate: 17.5 },
        { min: 3500000, max: 5000000, baseTax: 370000, rate: 20 },
        { min: 5000000, max: 8000000, baseTax: 670000, rate: 22.5 },
        { min: 8000000, max: 999999999, baseTax: 1345000, rate: 25 }
      ]
    },
    {
      _id: 'slab-21-22',
      year: '2021-2022',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
        { min: 1200000, max: 1800000, baseTax: 30000, rate: 10 },
        { min: 1800000, max: 2500000, baseTax: 90000, rate: 15 },
        { min: 2500000, max: 3500000, baseTax: 195000, rate: 17.5 },
        { min: 3500000, max: 5000000, baseTax: 370000, rate: 20 },
        { min: 5000000, max: 8000000, baseTax: 670000, rate: 22.5 },
        { min: 8000000, max: 999999999, baseTax: 1345000, rate: 25 }
      ]
    },
    {
      _id: 'slab-22-23',
      year: '2022-2023',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 2.5 },
        { min: 1200000, max: 2400000, baseTax: 15000, rate: 12.5 },
        { min: 2400000, max: 3600000, baseTax: 165000, rate: 22.5 },
        { min: 3600000, max: 6000000, baseTax: 435000, rate: 27.5 },
        { min: 6000000, max: 12000000, baseTax: 1095000, rate: 35 },
        { min: 12000000, max: 999999999, baseTax: 3195000, rate: 35 }
      ]
    },
    {
      _id: 'slab-23-24',
      year: '2023-24',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 2.5 },
        { min: 1200000, max: 2400000, baseTax: 15000, rate: 12.5 },
        { min: 2400000, max: 3600000, baseTax: 165000, rate: 22.5 },
        { min: 3600000, max: 6000000, baseTax: 435000, rate: 27.5 },
        { min: 6000000, max: 12000000, baseTax: 1095000, rate: 35 },
        { min: 12000000, max: 999999999, baseTax: 3195000, rate: 35 }
      ]
    },
    {
      _id: 'slab-24-25',
      year: '2024-2025',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
        { min: 1200000, max: 2200000, baseTax: 30000, rate: 15 },
        { min: 2200000, max: 3200000, baseTax: 180000, rate: 25 },
        { min: 3200000, max: 4100000, baseTax: 430000, rate: 30 },
        { min: 4100000, max: 999999999, baseTax: 700000, rate: 35 }
      ]
    },
    {
      _id: 'slab-25-26',
      year: '2025-2026',
      rules: [
        { min: 0, max: 600000, baseTax: 0, rate: 0 },
        { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
        { min: 1200000, max: 2200000, baseTax: 30000, rate: 15 },
        { min: 2200000, max: 3200000, baseTax: 180000, rate: 25 },
        { min: 3200000, max: 4100000, baseTax: 430000, rate: 30 },
        { min: 4100000, max: 999999999, baseTax: 700000, rate: 35 }
      ]
    }
  ],
  testimonials: [
    {
      _id: 't-1',
      name: 'Kamran Khan',
      photo: '/placeholder-client1.jpg',
      rating: 5,
      text: 'Digitax simplified my tax filing immensely. I completed my return within minutes, and their client dashboard kept me updated. Highly recommended!'
    },
    {
      _id: 't-2',
      name: 'Ayesha Siddiqui',
      photo: '/placeholder-client2.jpg',
      rating: 5,
      text: 'As a freelancer, taxes used to be a nightmare. Thanks to the professional advisors at Digitax, I registered my NTN and file returns effortlessly.'
    },
    {
      _id: 't-3',
      name: 'Zainab Ahmed',
      photo: '/placeholder-client3.jpg',
      rating: 4,
      text: 'Great customer service and highly professional. The tax calculator gave me an accurate assessment of my monthly tax deductions.'
    }
  ],
  team: [
    {
      _id: 'tm-1',
      name: 'Bilal Siddiqui',
      designation: 'Senior Tax Advisor & Founder',
      photo: '/placeholder-team1.jpg'
    },
    {
      _id: 'tm-2',
      name: 'Sarah Qureshi',
      designation: 'Corporate Legal Consultant',
      photo: '/placeholder-team2.jpg'
    },
    {
      _id: 'tm-3',
      name: 'Haris Mehmood',
      designation: 'FBR Audit Specialist',
      photo: '/placeholder-team3.jpg'
    }
  ],
  gallery: [
    { _id: 'g-1', url: '/placeholder-gallery1.jpg', caption: 'FBR Consultation Seminar' },
    { _id: 'g-2', url: '/placeholder-gallery2.jpg', caption: 'Corporate Business Launch' },
    { _id: 'g-3', url: '/placeholder-gallery3.jpg', caption: 'Digitax Team Workshop' },
    { _id: 'g-4', url: '/placeholder-gallery4.jpg', caption: 'Annual Client Meetup' }
  ],
  partners: [
    { _id: 'p-1', logoUrl: '/partner-1.png', name: 'FBR Portal Partner' },
    { _id: 'p-2', logoUrl: '/partner-2.png', name: 'SECP Consult Org' },
    { _id: 'p-3', logoUrl: '/partner-3.png', name: 'SMEDA Tech' },
    { _id: 'p-4', logoUrl: '/partner-4.png', name: 'ICAP Network' }
  ],
  faqs: [
    {
      _id: 'faq-1',
      question: 'What is active tax payer status, and why is it important?',
      answer: 'An Active Taxpayer is an individual or entity whose name appears in the Active Taxpayers List (ATL) issued by the FBR. Active status ensures reduced withholding tax rates on bank transactions, property purchases, and vehicle registration.'
    },
    {
      _id: 'faq-2',
      question: 'What documents are required to register for NTN?',
      answer: 'For a salary worker, you need a valid CNIC, a registered mobile number in your name, an active email address, and a copy of your utility bill or rent agreement for address verification.'
    },
    {
      _id: 'faq-3',
      question: 'Can I file my sales tax returns using Digitax?',
      answer: 'Yes, our business services team coordinates with you, gathers your invoices/sales records, registers your business under FBR/provincial GST, and files monthly sales tax returns on your behalf.'
    }
  ],
  blogs: [
    {
      _id: 'blog-1',
      title: 'Salaried Tax Slabs for 2025-2026 under Finance Act',
      excerpt: 'A detailed walkthrough of the new income tax brackets for salaried employees in Pakistan, explaining how to calculate your net salary.',
      content: 'The Federal Board of Revenue (FBR) has implemented the new tax slabs for the tax year 2025-2026. For salaried individuals, the threshold of tax-free annual income remains at PKR 600,000. For incomes exceeding this amount, tax rates range from 5% to 35%. This article covers the step-by-step calculations and bank withholding rates.',
      image: '/media__1780830896980.png',
      category: 'Income Tax',
      logoUrl: '/digitax-logo.png'
    },
    {
      _id: 'blog-2',
      title: 'How to check FBR Active Taxpayer List (ATL) Status',
      excerpt: 'Learn the easiest way to check your active taxpayer status via SMS or the FBR IRIS portal to avoid double withholding tax.',
      content: 'Being active on the FBR ATL list is critical to saving money on withholding tax. If you are a filer but your status shows inactive, you will pay double tax on bank withdrawals, property transfers, and utility bills. To check your status, send "ATL [13-digit CNIC]" to 9966, or log in to the FBR IRIS portal.',
      image: '/media__1780831116873.png',
      category: 'Tax Tips',
      logoUrl: '/digitax-logo.png'
    },
    {
      _id: 'blog-3',
      title: 'Sales Tax Registration for Service Sector (PRA & SRB)',
      excerpt: 'A guide on registering for sales tax on services in Punjab and Sindh, and how to file your monthly returns.',
      content: 'For businesses offering services in Punjab or Sindh, registration with the Punjab Revenue Authority (PRA) or Sindh Revenue Board (SRB) is mandatory. The registration requires a business NTN, utility bills, tenancy agreement, and bank account certificate. Filing occurs monthly by the 15th.',
      image: '/media__1780831143415.png',
      category: 'Sales Tax',
      logoUrl: '/digitax-logo.png'
    }
  ],
  settings: {
    announcement: 'File your tax return now | NTN Registration open | Deadline approaching - avoid FBR penalties!',
    heroTitle: 'File Your Taxes — Just in 6 Minutes!',
    heroSubtitle: 'Simplify your annual income tax returns with Pakistan\'s leading digital tax advisor. Handled securely by FBR-certified professionals.',
    heroImage: '/media__1780831087631.png',
    brandName: 'DIGITAX',
    logoUrl: '/digitax-logo.png',
    faviconUrl: '/digitax-logo.png',
    contactPhone: '+92 300 1234567',
    contactWhatsApp: '923001234567',
    contactEmail: 'support@digitax.pk',
    contactAddress: 'Office 402, 4th Floor, Tech Hub Center, Gulberg III, Lahore, Pakistan',
    mapLat: '31.5204',
    mapLng: '74.3587',
    mapZoom: '15',
    secPopularProductsImage: '/media__1780831116873.png',
    secTestimonialsImage: '/media__1780831143415.png',
    secTeamImage: '/media__1780831178546.png',
    secBlogImage: '/media__1780830896980.png',
    secGalleryImage: '/placeholder-gallery1.jpg',
    privacyPolicy: '<h1>Privacy Policy</h1><p>At DIGITAX, we respect your privacy. All your credentials, financial declarations, salary receipts, and FBR tax histories are securely processed and protected under strict confidentiality. We do not sell or share user data with unauthorized third parties.</p>',
    termsConditions: '<h1>Terms & Conditions</h1><p>Welcome to DIGITAX. By accessing our services, you agree to comply with our filing terms. All submissions are based on information provided by users, and we verify records before submitting. Filing deadlines are subject to FBR extensions.</p>',
    seoTitle: 'DIGITAX — Your Digital Tax Advisor | FBR Tax Filing Pakistan',
    seoDescription: 'Simplify your annual income tax returns with Pakistan\'s leading digital tax advisor. Handled securely by FBR-certified professionals.',
    seoKeywords: 'FBR tax filing, Pakistan tax return, income tax, STRN, NTN registration, digital tax advisor',
    ogTitle: 'DIGITAX — Your Digital Tax Advisor',
    ogDescription: 'File your income tax returns securely in under 6 minutes.',
    ogImage: '/digitax-logo.png',
    twitterTitle: 'DIGITAX Pakistan',
    twitterDescription: 'Register NTN & File FBR Taxes Online',
    twitterImage: '/digitax-logo.png',
    canonicalUrl: 'http://localhost:5173',
    structuredData: '{"@context":"https://schema.org","@type":"Organization","name":"DIGITAX","url":"http://localhost:5173","logo":"http://localhost:5173/digitax-logo.png"}',
    robotsTxt: 'User-agent: *\nDisallow: /admin\nDisallow: /dashboard',
    socialLinks: {
      facebook: 'https://facebook.com/digitax',
      youtube: 'https://youtube.com/digitax',
      twitter: 'https://twitter.com/digitax',
      linkedin: 'https://linkedin.com/company/digitax',
      whatsapp: 'https://wa.me/923001234567'
    }
  }
};

export const getStore = () => store;

// Helper to mock mongoose query results
export const mockCollection = (key) => {
  return {
    find: async (query = {}) => {
      let data = [...store[key]];
      // Simple exact match filter
      for (const [k, val] of Object.entries(query)) {
        if (k !== '_id' && typeof val !== 'object') {
          data = data.filter(item => item[k] === val);
        }
      }
      return data;
    },
    findOne: async (query = {}) => {
      let data = [...store[key]];
      for (const [k, val] of Object.entries(query)) {
        data = data.filter(item => item[k] === val);
      }
      return data[0] || null;
    },
    findById: async (id) => {
      return store[key].find(item => item._id === id) || null;
    },
    create: async (body) => {
      const item = { _id: `${key.slice(0,3)}-${Date.now()}`, ...body };
      store[key].push(item);
      return item;
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      const idx = store[key].findIndex(item => item._id === id);
      if (idx === -1) return null;
      store[key][idx] = { ...store[key][idx], ...update };
      return store[key][idx];
    },
    findByIdAndDelete: async (id) => {
      const idx = store[key].findIndex(item => item._id === id);
      if (idx === -1) return null;
      const item = store[key][idx];
      store[key].splice(idx, 1);
      return item;
    }
  };
};
