import React, { useState } from 'react';
import { API_BASE } from '../context/AuthContext';

const TaxTools = () => {
  const [salary, setSalary] = useState('');
  const [year, setYear] = useState('2025-2026');
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcResult, setCalcResult] = useState(null);
  const [calcError, setCalcError] = useState(null);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!salary || isNaN(salary) || salary <= 0) {
      setCalcError('Please enter a valid monthly salary.');
      return;
    }
    setCalcError(null);
    setCalcLoading(true);

    try {
      const res = await fetch(`${API_BASE}/calculator/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ salary: parseFloat(salary), year })
      });
      const data = await res.json();
      if (res.ok) {
        setCalcResult(data);
      } else {
        setCalcError(data.message || 'Calculation failed');
      }
    } catch (err) {
      setCalcError('Connection to calculation service failed. Try again.');
    } finally {
      setCalcLoading(false);
    }
  };

  return (
    <div className="container section-padding animate-fade-in">
      <div className="tax-tools-grid">
        {/* Left Sidebar Guide */}
        <aside className="sidebar-guide">
          <h2 className="sidebar-title">Tax Filing Guides</h2>
          
          <div className="sidebar-item">
            <h3 className="sidebar-item-title">1. Why File Returns?</h3>
            <p className="sidebar-item-desc">
              Being a filer reduces withholding taxes on banking cash transactions, registration fees for cars, and property taxes by up to 50%.
            </p>
          </div>

          <div className="sidebar-item">
            <h3 className="sidebar-item-title">2. Active Taxpayer status (ATL)</h3>
            <p className="sidebar-item-desc">
              After filing your return, FBR updates the Active Taxpayers List every Sunday night. Your status must show 'Active' to benefit from reduced tax rates.
            </p>
          </div>

          <div className="sidebar-item">
            <h3 className="sidebar-item-title">3. Important Deadlines</h3>
            <p className="sidebar-item-desc">
              The deadline for filing annual income tax returns for salaried individuals is generally September 30th of each year.
            </p>
          </div>

          <div className="sidebar-item">
            <h3 className="sidebar-item-title">4. Employer Tax Deductions</h3>
            <p className="sidebar-item-desc">
              Your employer must issue a salary tax certificate showing the gross amount paid and tax withheld at source under section 149.
            </p>
          </div>
        </aside>

        {/* Main Content Area: Calculator */}
        <main>
          <h1 style={{ fontSize: '36px', marginBottom: '8px' }}>Income Tax Calculator</h1>
          <p style={{ color: 'var(--color-gray-text)', marginBottom: '32px' }}>
            Check your tax slabs and estimate net take-home salary based on standard FBR brackets.
          </p>

          <div className="card-glass" style={{ padding: '32px' }}>
            <form onSubmit={handleCalculate}>
              <div className="calc-grid">
                <div className="form-group">
                  <label className="form-label">Monthly Gross Income (PKR)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 180000"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax Assessment Year</label>
                  <select
                    className="form-control"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    <option value="2025-2026">2025-2026 (Latest Slabs)</option>
                    <option value="2024-2025">2024-2025</option>
                    <option value="2023-24">2023-2024</option>
                    <option value="2022-2023">2022-2023</option>
                    <option value="2021-2022">2021-2022</option>
                    <option value="2020-2021">2020-2021</option>
                    <option value="2019-2020">2019-2020</option>
                    <option value="2018-2019">2018-2019</option>
                    <option value="2017-2018">2017-2018</option>
                  </select>
                </div>
              </div>

              <div className="text-center">
                <button type="submit" className="btn btn-primary" disabled={calcLoading}>
                  {calcLoading ? 'Calculating Slabs...' : 'Calculate Tax Liability'}
                </button>
              </div>
            </form>

            {calcError && (
              <div style={{ color: 'red', marginTop: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                ⚠️ {calcError}
              </div>
            )}

            {calcResult && (
              <div className="results-card" style={{ marginTop: '32px' }}>
                <h3 className="results-title">Calculated Tax Details ({year})</h3>
                <div className="results-grid">
                  <div className="result-item">
                    <div className="result-label">Monthly Deductible Tax</div>
                    <div className="result-value">PKR {calcResult.monthlyTax.toLocaleString()}</div>
                  </div>
                  <div className="result-item">
                    <div className="result-label">Take-Home Monthly Salary</div>
                    <div className="result-value net">PKR {calcResult.monthlySalaryAfterTax.toLocaleString()}</div>
                  </div>
                  <div className="result-item">
                    <div className="result-label">Annual Deductible Tax</div>
                    <div className="result-value">PKR {calcResult.annualTax.toLocaleString()}</div>
                  </div>
                  <div className="result-item">
                    <div className="result-label">Gross Annual Salary</div>
                    <div className="result-value">PKR {calcResult.annualSalary.toLocaleString()}</div>
                  </div>
                </div>
                {calcResult.slabInfo && (
                  <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--color-gray-text)', textAlign: 'center' }}>
                    * Slab Bracket applied: tax slab of {calcResult.slabInfo.rate}% applied on income exceeding PKR {calcResult.slabInfo.min.toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default TaxTools;
