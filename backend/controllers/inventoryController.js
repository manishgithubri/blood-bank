const Inventory = require('../models/Inventory');
const logAudit = require('../utils/auditLogger');

// @desc    Get all inventory
// @route   GET /api/inventory
// @access  Public
const getInventory = async (req, res, next) => {
  try {
    const { bloodGroup, location } = req.query;
    const filter = {};

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (location) filter.location = { $regex: location, $options: 'i' };

    const items = await Inventory.find(filter).sort({ bloodGroup: 1, location: 1 });

    const totalUnits = items.reduce((sum, item) => sum + item.availableUnits, 0);

    res.status(200).json({
      success: true,
      count: items.length,
      totalUnits,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new inventory record
// @route   POST /api/inventory
// @access  Private (Admin)
const createInventory = async (req, res, next) => {
  try {
    const { bloodGroup, availableUnits, location } = req.body;

    // Check if bloodGroup + location already exists
    const existing = await Inventory.findOne({ bloodGroup, location });
    if (existing) {
      existing.availableUnits += Number(availableUnits || 0);
      existing.lastUpdated = Date.now();
      await existing.save();

      await logAudit({
        userId: req.user._id,
        action: 'INVENTORY_INCREMENTED',
        entityType: 'Inventory',
        entityId: existing._id,
        description: `Added ${availableUnits} units to ${bloodGroup} at ${location}`,
      });

      return res.status(200).json({
        success: true,
        message: 'Existing inventory updated with additional units',
        data: existing,
      });
    }

    const item = await Inventory.create({
      bloodGroup,
      availableUnits: Number(availableUnits || 0),
      location,
      lastUpdated: Date.now(),
    });

    await logAudit({
      userId: req.user._id,
      action: 'INVENTORY_CREATED',
      entityType: 'Inventory',
      entityId: item._id,
      description: `New inventory created: ${item.availableUnits} units of ${bloodGroup} at ${location}`,
    });

    res.status(201).json({
      success: true,
      message: 'Inventory record created successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inventory record
// @route   PUT /api/inventory/:id
// @access  Private (Admin)
const updateInventory = async (req, res, next) => {
  try {
    const { bloodGroup, availableUnits, location } = req.body;
    let item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found',
      });
    }

    if (bloodGroup) item.bloodGroup = bloodGroup;
    if (availableUnits !== undefined) item.availableUnits = Math.max(0, Number(availableUnits));
    if (location) item.location = location;
    item.lastUpdated = Date.now();

    await item.save();

    await logAudit({
      userId: req.user._id,
      action: 'INVENTORY_UPDATED',
      entityType: 'Inventory',
      entityId: item._id,
      description: `Inventory ${item._id} updated: ${item.availableUnits} units of ${item.bloodGroup} at ${item.location}`,
    });

    res.status(200).json({
      success: true,
      message: 'Inventory updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Quick adjust units in inventory (add or deduct)
// @route   PATCH /api/inventory/:id/update
// @access  Private (Admin)
const adjustInventoryUnits = async (req, res, next) => {
  try {
    const { change, newUnits } = req.body;
    let item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found',
      });
    }

    const oldUnits = item.availableUnits;
    if (newUnits !== undefined) {
      item.availableUnits = Math.max(0, Number(newUnits));
    } else if (change !== undefined) {
      item.availableUnits = Math.max(0, item.availableUnits + Number(change));
    }

    item.lastUpdated = Date.now();
    await item.save();

    await logAudit({
      userId: req.user._id,
      action: 'INVENTORY_ADJUSTED',
      entityType: 'Inventory',
      entityId: item._id,
      description: `Stock adjusted for ${item.bloodGroup} at ${item.location}: ${oldUnits} -> ${item.availableUnits}`,
    });

    res.status(200).json({
      success: true,
      message: 'Inventory units adjusted successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  createInventory,
  updateInventory,
  adjustInventoryUnits,
};
