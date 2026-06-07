import { Service } from '../models/index.js';

// @desc    Get all business services
// @route   GET /api/services
// @access  Public
export const getServices = async (req, res) => {
  try {
    const services = await Service.find({});
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a business service card
// @route   POST /api/services
// @access  Private/Admin
export const createService = async (req, res) => {
  const { category, name, description, requirements, price, workingDays } = req.body;

  try {
    const service = await Service.create({
      category,
      name,
      description,
      requirements,
      price,
      workingDays
    });
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update service card
// @route   PUT /api/services/:id
// @access  Private/Admin
export const updateService = async (req, res) => {
  const { id } = req.params;
  const { category, name, description, requirements, price, workingDays } = req.body;

  try {
    const service = await Service.findByIdAndUpdate(id, {
      category,
      name,
      description,
      requirements,
      price,
      workingDays
    });

    if (!service) {
      return res.status(404).json({ message: 'Service card not found' });
    }

    res.json({ message: 'Service card updated successfully', service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete service card
// @route   DELETE /api/services/:id
// @access  Private/Admin
export const deleteService = async (req, res) => {
  const { id } = req.params;

  try {
    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      return res.status(404).json({ message: 'Service card not found' });
    }

    res.json({ message: 'Service card deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
