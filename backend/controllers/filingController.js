import { Filing, User } from '../models/index.js';
import PDFDocument from 'pdfkit';

// @desc    Submit a new tax filing
// @route   POST /api/filing
// @access  Private
export const submitFiling = async (req, res) => {
  const { year, personalInfo, incomeSources, taxCredits, taxDeductions } = req.body;

  if (!year) {
    return res.status(400).json({ message: 'Tax year is required.' });
  }

  try {
    const filing = await Filing.create({
      userId: req.user._id,
      year,
      personalInfo,
      incomeSources,
      taxCredits,
      taxDeductions,
      status: 'Pending'
    });

    res.status(201).json(filing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's filings
// @route   GET /api/filing/my-filings
// @access  Private
export const getMyFilings = async (req, res) => {
  try {
    const filings = await Filing.find({ userId: req.user._id });
    res.json(filings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all filings (Admin only)
// @route   GET /api/filing/all
// @access  Private/Admin
export const getAllFilings = async (req, res) => {
  try {
    const filings = await Filing.find({});
    
    // Enrich with user name/email
    const enrichedFilings = [];
    for (const f of filings) {
      const filingObj = f.toObject ? f.toObject() : f;
      const user = await User.findById(filingObj.userId);
      enrichedFilings.push({
        ...filingObj,
        clientName: user ? user.name : 'Unknown User',
        clientEmail: user ? user.email : ''
      });
    }

    res.json(enrichedFilings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single filing details
// @route   GET /api/filing/:id
// @access  Private
export const getFilingById = async (req, res) => {
  try {
    const filing = await Filing.findById(req.params.id);
    if (!filing) {
      return res.status(404).json({ message: 'Filing request not found' });
    }

    // Authorization check: User can view their own, or admin
    if (filing.userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this filing record' });
    }

    const client = await User.findById(filing.userId);

    res.json({
      filing,
      client: client ? { name: client.name, email: client.email, mobile: client.mobile, cnic: client.cnic } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update filing status (Admin only)
// @route   PUT /api/filing/:id/status
// @access  Private/Admin
export const updateFilingStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const filing = await Filing.findByIdAndUpdate(req.params.id, { status });
    if (!filing) {
      return res.status(404).json({ message: 'Filing request not found' });
    }
    res.json({ message: 'Filing status updated successfully.', status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate PDF assessment summary
// @route   GET /api/filing/:id/pdf
// @access  Private
export const downloadFilingPDF = async (req, res) => {
  try {
    const filing = await Filing.findById(req.params.id);
    if (!filing) {
      return res.status(404).json({ message: 'Filing record not found' });
    }

    // Auth check
    if (filing.userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to download this report' });
    }

    const client = await User.findById(filing.userId);

    // Create PDF document
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Digitax_Filing_Assessment_${filing.year}.pdf`);

    doc.pipe(res);

    // Color Palette
    const primaryColor = '#1A56A0';
    const darkBlue = '#0D3B7A';
    const textDark = '#111827';
    const textMuted = '#6B7280';
    const lightGrey = '#E8F0FA';

    // Header Title Banner
    doc.rect(50, 45, 495, 60).fill(primaryColor);
    doc.fillColor('#FFFFFF')
       .font('Helvetica-Bold')
       .fontSize(22)
       .text('DIGITAX assessment report', 65, 55);
    doc.fontSize(10)
       .font('Helvetica')
       .text('Your Digital Tax Advisor | Secure & Certified Filing', 65, 82);

    // Report Summary Block
    doc.fillColor(textDark)
       .fontSize(12)
       .font('Helvetica-Bold')
       .text('Assessment Summary', 50, 130);
    
    doc.moveTo(50, 145).lineTo(545, 145).strokeColor(primaryColor).lineWidth(1).stroke();

    // Client Info Column Left
    doc.fillColor(textDark).font('Helvetica-Bold').fontSize(10).text('Client Name:', 50, 160);
    doc.font('Helvetica').text(filing.personalInfo?.fullName || client?.name || 'N/A', 150, 160);

    doc.font('Helvetica-Bold').text('CNIC Number:', 50, 175);
    doc.font('Helvetica').text(filing.personalInfo?.cnic || client?.cnic || 'N/A', 150, 175);

    doc.font('Helvetica-Bold').text('Mobile Number:', 50, 190);
    doc.font('Helvetica').text(filing.personalInfo?.mobile || client?.mobile || 'N/A', 150, 190);

    // Filing Info Column Right
    doc.font('Helvetica-Bold').text('Tax Assessment Year:', 300, 160);
    doc.font('Helvetica').text(filing.year, 420, 160);

    doc.font('Helvetica-Bold').text('Filing Status:', 300, 175);
    doc.fillColor(filing.status === 'Completed' ? '#10B981' : '#F59E0B')
       .font('Helvetica-Bold')
       .text(filing.status, 420, 175);

    doc.fillColor(textDark)
       .font('Helvetica-Bold')
       .text('Residency / Nation:', 300, 190);
    doc.font('Helvetica').text(`${filing.personalInfo?.residentStatus || 'Resident'} / ${filing.personalInfo?.nationality || 'Pakistani'}`, 420, 190);

    // Section 1: Income Declared
    doc.fillColor(darkBlue).font('Helvetica-Bold').fontSize(12).text('1. Income Sources & Declarations', 50, 225);
    doc.moveTo(50, 240).lineTo(545, 240).strokeColor(lightGrey).lineWidth(1).stroke();

    let incomeY = 255;
    const selectedIncomes = filing.incomeSources?.selectedTypes || [];
    doc.fillColor(textDark).fontSize(10).font('Helvetica-Bold').text('Selected income channels:', 50, incomeY);
    doc.font('Helvetica').text(selectedIncomes.join(', ') || 'None declared', 180, incomeY);

    if (selectedIncomes.includes('Salary')) {
      incomeY += 20;
      doc.fillColor(textDark).font('Helvetica-Bold').text('Annual Taxable Salary:', 50, incomeY);
      doc.font('Helvetica').text(`PKR ${parseFloat(filing.incomeSources?.salary?.annualSalary || 0).toLocaleString()}`, 180, incomeY);

      incomeY += 15;
      doc.font('Helvetica-Bold').text('Employer Tax Withheld:', 50, incomeY);
      doc.font('Helvetica').text(`PKR ${parseFloat(filing.incomeSources?.salary?.employerTax || 0).toLocaleString()}`, 180, incomeY);
    }

    // Section 2: Tax Credits & Rebates
    let creditY = incomeY + 35;
    doc.fillColor(darkBlue).font('Helvetica-Bold').fontSize(12).text('2. Tax Rebates & Credits Qualified', 50, creditY);
    doc.moveTo(50, creditY + 15).lineTo(545, creditY + 15).strokeColor(lightGrey).lineWidth(1).stroke();

    creditY += 25;
    doc.fillColor(textDark).font('Helvetica-Bold').fontSize(10).text('Tuition Fee Rebate:', 50, creditY);
    const paidTuition = filing.taxCredits?.tuitionFee === 'Yes';
    doc.font('Helvetica').text(paidTuition ? `Yes (${filing.taxCredits.tuitionCount} Children, Fees: PKR ${filing.taxCredits.tuitionFeePerChild})` : 'No', 180, creditY);

    creditY += 15;
    doc.font('Helvetica-Bold').text('Approved Charity Donation:', 50, creditY);
    doc.font('Helvetica').text(filing.taxCredits?.charityCheque === 'Yes' ? 'Yes' : 'No', 180, creditY);

    creditY += 15;
    doc.font('Helvetica-Bold').text('Pension Fund Investment:', 50, creditY);
    doc.font('Helvetica').text(filing.taxCredits?.pensionFund === 'Yes' ? 'Yes' : 'No', 180, creditY);

    // Section 3: Tax Deductions / Withholdings
    let deductY = creditY + 35;
    doc.fillColor(darkBlue).font('Helvetica-Bold').fontSize(12).text('3. Withholding Tax Categories Selected', 50, deductY);
    doc.moveTo(50, deductY + 15).lineTo(545, deductY + 15).strokeColor(lightGrey).lineWidth(1).stroke();

    deductY += 25;
    const selectedDeductions = filing.taxDeductions?.selectedTypes || [];
    doc.fillColor(textMuted).fontSize(10).font('Helvetica').text('Active withholding categories for FBR reconciliation:', 50, deductY);
    
    deductY += 20;
    doc.fillColor(textDark).font('Helvetica-Bold').text(selectedDeductions.join(' | ') || 'None selected', 50, deductY);

    // Legal Disclaimer Box
    doc.rect(50, 480, 495, 80).fill('#F3F4F6');
    doc.fillColor(textMuted)
       .font('Helvetica-Oblique')
       .fontSize(8)
       .text('Disclaimer: This report is a draft assessment based on client input declarations. The actual tax liability, final filing submission, and verification status depend on the official data checked against FBR IRIS and active tax lists. Digitax holds no liability for incorrect declarations supplied by the user.', 60, 490, { width: 475 });

    // Footer lines
    doc.moveTo(50, 750).lineTo(545, 750).strokeColor(primaryColor).lineWidth(1).stroke();
    doc.fillColor(textMuted)
       .font('Helvetica')
       .fontSize(8)
       .text('Digitax HQ, Office 402, 4th Floor, Tech Hub Center, Gulberg III, Lahore, Pakistan | support@digitax.pk', 50, 760, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('PDF error:', error);
    res.status(500).json({ message: 'Error generating PDF summary report' });
  }
};
