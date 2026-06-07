import { Slab } from '../models/index.js';

// @desc    Calculate Income Tax for Pakistan
// @route   POST /api/calculator/calculate
// @access  Public
export const calculateTax = async (req, res) => {
  const { salary, year } = req.body;

  if (!salary || isNaN(salary) || salary < 0) {
    return res.status(400).json({ message: 'Invalid salary input. Please enter a positive number.' });
  }

  if (!year) {
    return res.status(400).json({ message: 'Please select a tax year.' });
  }

  try {
    const slab = await Slab.findOne({ year });

    if (!slab) {
      return res.status(404).json({ message: `Tax slabs not found for year ${year}.` });
    }

    const monthlySalary = parseFloat(salary);
    const annualSalary = monthlySalary * 12;
    let annualTax = 0;
    let matchingRule = null;

    // Find the rule that covers this annual salary
    for (const rule of slab.rules) {
      if (annualSalary > rule.min && (annualSalary <= rule.max || !rule.max)) {
        matchingRule = rule;
        break;
      }
    }

    // Fallback: check rules in ascending order just in case
    if (!matchingRule && slab.rules.length > 0) {
      // Sort rules
      const sortedRules = [...slab.rules].sort((a, b) => a.min - b.min);
      for (const rule of sortedRules) {
        if (annualSalary > rule.min && (annualSalary <= rule.max || !rule.max)) {
          matchingRule = rule;
          break;
        }
      }
      // If still not found, take the last one
      if (!matchingRule) {
        matchingRule = sortedRules[sortedRules.length - 1];
      }
    }

    if (matchingRule) {
      const taxableAmount = annualSalary - matchingRule.min;
      annualTax = matchingRule.baseTax + (taxableAmount * (matchingRule.rate / 100));
    }

    const monthlyTax = annualTax / 12;
    const monthlySalaryAfterTax = monthlySalary - monthlyTax;
    const annualSalaryAfterTax = annualSalary - annualTax;

    res.json({
      monthlyTax: Math.round(monthlyTax),
      monthlySalaryAfterTax: Math.round(monthlySalaryAfterTax),
      annualTax: Math.round(annualTax),
      annualSalary: Math.round(annualSalary),
      annualSalaryAfterTax: Math.round(annualSalaryAfterTax),
      slabInfo: matchingRule ? {
        min: matchingRule.min,
        max: matchingRule.max,
        baseTax: matchingRule.baseTax,
        rate: matchingRule.rate
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all tax slabs
// @route   GET /api/calculator/slabs
// @access  Public
export const getSlabs = async (req, res) => {
  try {
    const slabs = await Slab.find({});
    res.json(slabs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create/Add new tax slabs for a year
// @route   POST /api/calculator/slabs
// @access  Private/Admin
export const createSlab = async (req, res) => {
  const { year, rules } = req.body;

  try {
    const slabExists = await Slab.findOne({ year });
    if (slabExists) {
      return res.status(400).json({ message: `Slab for year ${year} already exists.` });
    }

    const slab = await Slab.create({ year, rules });
    res.status(201).json(slab);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update tax slabs for a year
// @route   PUT /api/calculator/slabs/:id
// @access  Private/Admin
export const updateSlab = async (req, res) => {
  const { id } = req.params;
  const { year, rules } = req.body;

  try {
    const slab = await Slab.findByIdAndUpdate(id, { year, rules });
    if (!slab) {
      return res.status(404).json({ message: 'Slab configuration not found.' });
    }
    res.json({ message: 'Slab configuration updated successfully.', slab });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete tax slabs for a year
// @route   DELETE /api/calculator/slabs/:id
// @access  Private/Admin
export const deleteSlab = async (req, res) => {
  const { id } = req.params;

  try {
    const slab = await Slab.findByIdAndDelete(id);
    if (!slab) {
      return res.status(404).json({ message: 'Slab configuration not found.' });
    }
    res.json({ message: 'Slab configuration deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
