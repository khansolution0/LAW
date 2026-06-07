import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';

const FilingWizard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  // --- WIZARD FLOW STATE ---
  const [currentStep, setCurrentStep] = useState(0); // 0 = year selection, 1 to 5 = steps
  const [year, setYear] = useState('2025-2026');

  // Step 1: Personal Info
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    dob: '',
    cnic: '',
    occupation: 'Corporate Sector',
    email: '',
    mobile: '',
    nationality: 'Pakistani',
    residentStatus: 'Resident'
  });

  // Prefill details from Auth
  useEffect(() => {
    if (user) {
      setPersonalInfo((prev) => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        cnic: user.cnic || '',
        mobile: user.mobile || ''
      }));
    }
  }, [user]);

  // Step 2: Income Sources
  const [selectedIncomeTypes, setSelectedIncomeTypes] = useState([]);
  const [annualSalary, setAnnualSalary] = useState('');
  const [employerTax, setEmployerTax] = useState('');

  // Step 3: Tax Credits
  const [qualifyRebates, setQualifyRebates] = useState('No');
  const [charityCheque, setCharityCheque] = useState('No');
  const [pensionFund, setPensionFund] = useState('No');
  const [tuitionFee, setTuitionFee] = useState('No');
  const [tuitionCount, setTuitionCount] = useState(1);
  const [tuitionFeePerChild, setTuitionFeePerChild] = useState('');

  // Step 4: Tax Deductions
  const [selectedDeductionTypes, setSelectedDeductionTypes] = useState([]);

  // Submission loading
  const [submitting, setSubmitting] = useState(false);

  // --- SELECTION DEFINITIONS ---
  const incomeTypes = [
    { label: 'Salary', icon: '💵' },
    { label: 'Business / Self-Employed', icon: '💼' },
    { label: 'Freelance', icon: '💻' },
    { label: 'Professional', icon: '🩺' },
    { label: 'Pension', icon: '👴' },
    { label: 'Agriculture', icon: '🚜' },
    { label: 'Commission', icon: '🤝' },
    { label: 'Service', icon: '🛠️' },
    { label: 'Partnership / AOP', icon: '👥' },
    { label: 'Rent / Property', icon: '🏠' },
    { label: 'Sale Profit', icon: '💰' },
    { label: 'Profit on Savings', icon: '🏦' },
    { label: 'Dividend / Capital Gain', icon: '📈' },
    { label: 'Other Income', icon: '🎁' }
  ];

  const deductionTypes = [
    { label: 'Bank Transactions', icon: '🏦' },
    { label: 'Vehicle Purchase/Registration', icon: '🚗' },
    { label: 'Electricity Utilities', icon: '⚡' },
    { label: 'Gas Utilities', icon: '🔥' },
    { label: 'Mobile/Internet Bills', icon: '📱' },
    { label: 'Air Tickets / Travel', icon: '✈️' },
    { label: 'Property Registry', icon: '🏡' }
  ];

  const toggleIncomeType = (label) => {
    if (selectedIncomeTypes.includes(label)) {
      setSelectedIncomeTypes(selectedIncomeTypes.filter((x) => x !== label));
    } else {
      setSelectedIncomeTypes([...selectedIncomeTypes, label]);
    }
  };

  const toggleDeductionType = (label) => {
    if (selectedDeductionTypes.includes(label)) {
      setSelectedDeductionTypes(selectedDeductionTypes.filter((x) => x !== label));
    } else {
      setSelectedDeductionTypes([...selectedDeductionTypes, label]);
    }
  };

  const handleNext = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const filingData = {
      year,
      personalInfo,
      incomeSources: {
        selectedTypes: selectedIncomeTypes,
        salary: {
          annualSalary: parseFloat(annualSalary) || 0,
          employerTax: parseFloat(employerTax) || 0
        }
      },
      taxCredits: {
        qualifyRebates,
        charityCheque,
        pensionFund,
        tuitionFee,
        tuitionCount: qualifyRebates === 'Yes' && tuitionFee === 'Yes' ? parseInt(tuitionCount) : 0,
        tuitionFeePerChild: qualifyRebates === 'Yes' && tuitionFee === 'Yes' ? parseFloat(tuitionFeePerChild) || 0 : 0
      },
      taxDeductions: {
        selectedTypes: selectedDeductionTypes
      }
    };

    try {
      const res = await fetch(`${API_BASE}/filing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(filingData)
      });
      if (res.ok) {
        navigate('/dashboard');
      } else {
        const errorData = await res.json();
        alert(`Error submitting return: ${errorData.message}`);
      }
    } catch (err) {
      console.error('Submit filing error:', err);
      alert('Failed to connect to FBR server fallback.');
    } finally {
      setSubmitting(false);
    }
  };

  // --- RENDER STEPS ---
  return (
    <div className="container section-padding animate-fade-in">
      {/* 0. TAX YEAR SELECTION */}
      {currentStep === 0 && (
        <div className="auth-card" style={{ margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Start a New Tax Return</h2>
          <p style={{ color: 'var(--color-gray-text)', marginBottom: '24px' }}>
            Select the tax assessment year you wish to file for:
          </p>
          <div className="form-group">
            <select
              className="form-control"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={{ fontSize: '16px', textAlign: 'center' }}
            >
              <option value="2025-2026">Tax Year 2025-2026</option>
              <option value="2024-2025">Tax Year 2024-2025</option>
              <option value="2023-24">Tax Year 2023-2024</option>
              <option value="2022-2023">Tax Year 2022-2023</option>
              <option value="2021-2022">Tax Year 2021-2022</option>
              <option value="2020-2021">Tax Year 2020-2021</option>
              <option value="2019-2020">Tax Year 2019-2020</option>
              <option value="2018-2019">Tax Year 2018-2019</option>
              <option value="2017-2018">Tax Year 2017-2018</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleNext}>
            + File a New Return
          </button>
        </div>
      )}

      {currentStep > 0 && (
        <div>
          {/* Progress nodes */}
          <div className="wizard-progress-bar">
            <div 
              className="wizard-progress-bar-fill" 
              style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            />
            {['Personal Info', 'Income Sources', 'Rebates/Credits', 'Withholding', 'Review'].map((label, idx) => {
              let nodeClass = 'wizard-step-node';
              if (currentStep === idx + 1) nodeClass += ' active';
              else if (currentStep > idx + 1) nodeClass += ' completed';
              return (
                <div key={idx} className={nodeClass}>
                  <div className="wizard-step-circle">{idx + 1}</div>
                  <span className="wizard-step-label">{label}</span>
                </div>
              );
            })}
          </div>

          <div className="wizard-form-box">
            {/* STEP 1: PERSONAL INFORMATION */}
            {currentStep === 1 && (
              <div>
                <h2 className="wizard-step-heading">Step 1 — Personal Information</h2>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name (FBR Record matching)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={personalInfo.fullName}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <input
                      type="date"
                      className="form-control"
                      value={personalInfo.dob}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, dob: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CNIC Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={personalInfo.cnic}
                      readOnly
                      style={{ backgroundColor: 'var(--color-gray-light)', cursor: 'not-allowed' }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Occupation Sector</label>
                    <select
                      className="form-control"
                      value={personalInfo.occupation}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, occupation: e.target.value })}
                    >
                      <option value="Corporate Sector">Corporate Sector</option>
                      <option value="Federal Govt">Federal Govt</option>
                      <option value="Provincial Govt">Provincial Govt</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Teacher">Teacher / Lecturer</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Active Mobile Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={personalInfo.mobile}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, mobile: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Nationality</label>
                    <div className="toggle-btn-group">
                      <button 
                        type="button"
                        className={`toggle-btn ${personalInfo.nationality === 'Pakistani' ? 'active' : ''}`}
                        onClick={() => setPersonalInfo({ ...personalInfo, nationality: 'Pakistani' })}
                      >
                        Pakistani
                      </button>
                      <button 
                        type="button"
                        className={`toggle-btn ${personalInfo.nationality === 'Foreigner' ? 'active' : ''}`}
                        onClick={() => setPersonalInfo({ ...personalInfo, nationality: 'Foreigner' })}
                      >
                        Foreigner
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Residency Status</label>
                    <div className="toggle-btn-group">
                      <button 
                        type="button"
                        className={`toggle-btn ${personalInfo.residentStatus === 'Resident' ? 'active' : ''}`}
                        onClick={() => setPersonalInfo({ ...personalInfo, residentStatus: 'Resident' })}
                      >
                        Resident
                      </button>
                      <button 
                        type="button"
                        className={`toggle-btn ${personalInfo.residentStatus === 'Non-Resident' ? 'active' : ''}`}
                        onClick={() => setPersonalInfo({ ...personalInfo, residentStatus: 'Non-Resident' })}
                      >
                        Non-Resident
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: INCOME SOURCES */}
            {currentStep === 2 && (
              <div>
                <h2 className="wizard-step-heading">Step 2 — Income Channels</h2>
                <p style={{ color: 'var(--color-gray-text)', marginBottom: '16px' }}>
                  <strong>Now Let's Add Your Income</strong>. Click all categories that apply to you for FBR declaration:
                </p>

                <div className="options-selector-grid">
                  {incomeTypes.map((item) => (
                    <div 
                      key={item.label}
                      className={`option-select-card ${selectedIncomeTypes.includes(item.label) ? 'selected' : ''}`}
                      onClick={() => toggleIncomeType(item.label)}
                    >
                      <span className="option-card-icon">{item.icon}</span>
                      <span className="option-card-label">{item.label}</span>
                    </div>
                  ))}
                </div>

                {selectedIncomeTypes.includes('Salary') && (
                  <div className="card-glass" style={{ marginTop: '24px', borderColor: 'var(--color-primary)' }}>
                    <h3 style={{ fontSize: '18px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>
                      What is your Annual Taxable Salary?
                    </h3>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Annual Salary (Gross PKR)</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="e.g. 1800000"
                          value={annualSalary}
                          onChange={(e) => setAnnualSalary(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Tax Deducted by Employer (PKR)</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="e.g. 75000"
                          value={employerTax}
                          onChange={(e) => setEmployerTax(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: TAX CREDITS & REBATES */}
            {currentStep === 3 && (
              <div>
                <h2 className="wizard-step-heading">Step 3 — Tax Credits & Rebates</h2>
                <div className="form-group" style={{ marginBottom: '28px' }}>
                  <label className="form-label" style={{ fontSize: '16px' }}>Do you qualify for any Tax Rebates?</label>
                  <div className="toggle-btn-group">
                    <button 
                      type="button" 
                      className={`toggle-btn ${qualifyRebates === 'Yes' ? 'active' : ''}`}
                      onClick={() => setQualifyRebates('Yes')}
                    >
                      Yes
                    </button>
                    <button 
                      type="button" 
                      className={`toggle-btn ${qualifyRebates === 'No' ? 'active' : ''}`}
                      onClick={() => setQualifyRebates('No')}
                    >
                      No
                    </button>
                  </div>
                </div>

                {qualifyRebates === 'Yes' && (
                  <div className="card-glass animate-fade-in" style={{ borderColor: 'var(--color-primary)' }}>
                    {/* Charity */}
                    <div className="form-group" style={{ borderBottom: '1px solid var(--color-light-bg)', paddingBottom: '16px' }}>
                      <label className="form-label">Any donation via crossed cheque to an approved charity (Section 61)?</label>
                      <div className="toggle-btn-group">
                        <button type="button" className={`toggle-btn ${charityCheque === 'Yes' ? 'active' : ''}`} onClick={() => setCharityCheque('Yes')}>Yes</button>
                        <button type="button" className={`toggle-btn ${charityCheque === 'No' ? 'active' : ''}`} onClick={() => setCharityCheque('No')}>No</button>
                      </div>
                    </div>

                    {/* Pension */}
                    <div className="form-group" style={{ borderBottom: '1px solid var(--color-light-bg)', paddingBottom: '16px', paddingTop: '16px' }}>
                      <label className="form-label">Investment in an approved pension fund (Section 63)?</label>
                      <div className="toggle-btn-group">
                        <button type="button" className={`toggle-btn ${pensionFund === 'Yes' ? 'active' : ''}`} onClick={() => setPensionFund('Yes')}>Yes</button>
                        <button type="button" className={`toggle-btn ${pensionFund === 'No' ? 'active' : ''}`} onClick={() => setPensionFund('No')}>No</button>
                      </div>
                    </div>

                    {/* Tuition Fee */}
                    <div className="form-group" style={{ paddingTop: '16px' }}>
                      <label className="form-label">Did you pay tuition fee for children's education (Section 60D)?</label>
                      <div className="toggle-btn-group" style={{ marginBottom: '16px' }}>
                        <button type="button" className={`toggle-btn ${tuitionFee === 'Yes' ? 'active' : ''}`} onClick={() => setTuitionFee('Yes')}>Yes</button>
                        <button type="button" className={`toggle-btn ${tuitionFee === 'No' ? 'active' : ''}`} onClick={() => setTuitionFee('No')}>No</button>
                      </div>

                      {tuitionFee === 'Yes' && (
                        <div className="grid-2 animate-fade-in">
                          <div className="form-group">
                            <label className="form-label">Number of Children enrolled</label>
                            <input
                              type="number"
                              className="form-control"
                              min="1"
                              value={tuitionCount}
                              onChange={(e) => setTuitionCount(e.target.value)}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Tuition fee paid per child (Annual)</label>
                            <input
                              type="number"
                              className="form-control"
                              placeholder="e.g. 150000"
                              value={tuitionFeePerChild}
                              onChange={(e) => setTuitionFeePerChild(e.target.value)}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: TAX DEDUCTIONS / WITHHOLDING */}
            {currentStep === 4 && (
              <div>
                <h2 className="wizard-step-heading">Step 4 — Tax Deduction Information</h2>
                <p style={{ color: 'var(--color-gray-text)', marginBottom: '16px' }}>
                  Select all utility bills, vehicle purchases, or bank transactions where FBR withholding taxes were deducted at source:
                </p>

                <div className="options-selector-grid">
                  {deductionTypes.map((item) => (
                    <div 
                      key={item.label}
                      className={`option-select-card ${selectedDeductionTypes.includes(item.label) ? 'selected' : ''}`}
                      onClick={() => toggleDeductionType(item.label)}
                    >
                      <span className="option-card-icon">{item.icon}</span>
                      <span className="option-card-label">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW & SUBMIT */}
            {currentStep === 5 && (
              <div>
                <h2 className="wizard-step-heading">Step 5 — Review & Submit</h2>
                <p style={{ color: 'var(--color-gray-text)', marginBottom: '24px' }}>
                  Please review all FBR declarations before submitting your tax file return to the audit advisors:
                </p>

                <div className="review-summary-box">
                  <div className="review-section">
                    <h3 className="review-section-title">Personal Details (Tax Year: {year})</h3>
                    <div className="review-data-row">
                      <div className="review-data-label">Full Name</div>
                      <div>{personalInfo.fullName}</div>
                    </div>
                    <div className="review-data-row">
                      <div className="review-data-label">Date of Birth</div>
                      <div>{personalInfo.dob}</div>
                    </div>
                    <div className="review-data-row">
                      <div className="review-data-label">Residency Status</div>
                      <div>{personalInfo.residentStatus} ({personalInfo.nationality})</div>
                    </div>
                    <div className="review-data-row">
                      <div className="review-data-label">Occupation</div>
                      <div>{personalInfo.occupation}</div>
                    </div>
                  </div>

                  <div className="review-section">
                    <h3 className="review-section-title">Income Declarations</h3>
                    <div className="review-data-row">
                      <div className="review-data-label">Selected Income Channels</div>
                      <div>{selectedIncomeTypes.join(', ') || 'No income declared'}</div>
                    </div>
                    {selectedIncomeTypes.includes('Salary') && (
                      <>
                        <div className="review-data-row">
                          <div className="review-data-label">Annual Salary (Gross)</div>
                          <div>PKR {parseFloat(annualSalary || 0).toLocaleString()}</div>
                        </div>
                        <div className="review-data-row">
                          <div className="review-data-label">Tax Withheld by Employer</div>
                          <div>PKR {parseFloat(employerTax || 0).toLocaleString()}</div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="review-section">
                    <h3 className="review-section-title">Tax Credits & Deductions</h3>
                    <div className="review-data-row">
                      <div className="review-data-label">Qualified for Rebates</div>
                      <div>{qualifyRebates}</div>
                    </div>
                    {qualifyRebates === 'Yes' && (
                      <div style={{ paddingLeft: '16px', fontSize: '13px', color: 'var(--color-gray-text)' }}>
                        <div>• Charity cheque donations: {charityCheque}</div>
                        <div>• Approved pension investment: {pensionFund}</div>
                        <div>• Children Tuition Fee rebate: {tuitionFee === 'Yes' ? `${tuitionCount} children, PKR ${tuitionFeePerChild}/child` : 'No'}</div>
                      </div>
                    )}
                    <div className="review-data-row" style={{ marginTop: '12px' }}>
                      <div className="review-data-label">Withholding Categories</div>
                      <div>{selectedDeductionTypes.join(', ') || 'No withholding items checked'}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="wizard-actions-bar">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleBack}
                disabled={currentStep === 1}
              >
                ‹ Back
              </button>

              {currentStep < 5 ? (
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleNext}
                >
                  Next ›
                </button>
              ) : (
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting Return File...' : 'Submit Tax Return'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilingWizard;
