const BloodRequest = require('../models/BloodRequest');
const logAudit = require('../utils/auditLogger');

// @desc    Create a blood request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res, next) => {
  try {
    const {
      bloodGroup,
      unitsRequired,
      hospitalName,
      location,
      urgency,
      requiredDate,
      contactNumber,
      reason,
    } = req.body;

    const request = await BloodRequest.create({
      requesterId: req.user._id,
      bloodGroup,
      unitsRequired,
      hospitalName,
      location,
      urgency: urgency || 'Normal',
      requiredDate,
      contactNumber,
      reason,
      status: 'Pending',
    });

    await logAudit({
      userId: req.user._id,
      action: 'BLOOD_REQUEST_CREATED',
      entityType: 'BloodRequest',
      entityId: request._id,
      description: `New ${request.urgency} request created for ${request.unitsRequired} units of ${bloodGroup}`,
    });

    const populatedRequest = await BloodRequest.findById(request._id).populate(
      'requesterId',
      'name email phone'
    );

    res.status(201).json({
      success: true,
      message: 'Blood request submitted successfully',
      data: populatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all blood requests with filters
// @route   GET /api/requests
// @access  Public (or Private depending on parameters)
const getRequests = async (req, res, next) => {
  try {
    const { bloodGroup, location, urgency, status, requesterId, myRequests } =
      req.query;
    const filter = {};

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (urgency) filter.urgency = urgency;
    if (status) filter.status = status;

    if (requesterId) {
      filter.requesterId = requesterId;
    } else if (myRequests === 'true' && req.user) {
      filter.requesterId = req.user._id;
    }

    const requests = await BloodRequest.find(filter)
      .populate('requesterId', 'name email phone')
      .sort({
        // Urgency priority first (Emergency > Urgent > Normal)
        createdAt: -1,
      });

    // Custom sort to place Emergency & Urgent first when reviewing open requests
    const sorted = requests.sort((a, b) => {
      const urgencyScore = { Emergency: 3, Urgent: 2, Normal: 1 };
      const scoreDiff = (urgencyScore[b.urgency] || 1) - (urgencyScore[a.urgency] || 1);
      if (scoreDiff !== 0 && a.status === 'Pending' && b.status === 'Pending') {
        return scoreDiff;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.status(200).json({
      success: true,
      count: sorted.length,
      data: sorted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single blood request
// @route   GET /api/requests/:id
// @access  Public
const getRequestById = async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id).populate(
      'requesterId',
      'name email phone'
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a blood request
// @route   PUT /api/requests/:id
// @access  Private (Owner or Admin)
const updateRequest = async (req, res, next) => {
  try {
    let request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    if (
      request.requesterId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this blood request',
      });
    }

    const {
      bloodGroup,
      unitsRequired,
      hospitalName,
      location,
      urgency,
      requiredDate,
      contactNumber,
      reason,
      status,
    } = req.body;

    if (bloodGroup) request.bloodGroup = bloodGroup;
    if (unitsRequired) request.unitsRequired = unitsRequired;
    if (hospitalName) request.hospitalName = hospitalName;
    if (location) request.location = location;
    if (urgency) request.urgency = urgency;
    if (requiredDate) request.requiredDate = requiredDate;
    if (contactNumber) request.contactNumber = contactNumber;
    if (reason) request.reason = reason;
    if (status) request.status = status;

    await request.save();

    await logAudit({
      userId: req.user._id,
      action: 'BLOOD_REQUEST_UPDATED',
      entityType: 'BloodRequest',
      entityId: request._id,
      description: `Blood request ${request._id} updated by ${req.user.name}`,
    });

    const updated = await BloodRequest.findById(request._id).populate(
      'requesterId',
      'name email phone'
    );

    res.status(200).json({
      success: true,
      message: 'Blood request updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blood request
// @route   DELETE /api/requests/:id
// @access  Private (Owner or Admin)
const deleteRequest = async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    if (
      request.requesterId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blood request',
      });
    }

    await BloodRequest.findByIdAndDelete(req.params.id);

    await logAudit({
      userId: req.user._id,
      action: 'BLOOD_REQUEST_DELETED',
      entityType: 'BloodRequest',
      entityId: request._id,
      description: `Blood request ${request._id} deleted by ${req.user.name}`,
    });

    res.status(200).json({
      success: true,
      message: 'Blood request removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update status of a blood request (Accept, Approve, Fulfill, Cancel, Reject)
// @route   PATCH /api/requests/:id/status
// @access  Private
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Approved', 'Fulfilled', 'Cancelled', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    // Role verification:
    // Donor can accept or mark request status
    // Requester can cancel/fulfill their own request
    // Admin can approve, reject, fulfill or cancel any request
    const isOwner = request.requesterId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isDonor = req.user.role === 'donor';

    if (!isOwner && !isAdmin && !isDonor) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to change status of this request',
      });
    }

    const oldStatus = request.status;
    request.status = status;
    await request.save();

    await logAudit({
      userId: req.user._id,
      action: 'BLOOD_REQUEST_STATUS_CHANGED',
      entityType: 'BloodRequest',
      entityId: request._id,
      description: `Status changed from ${oldStatus} to ${status} by ${req.user.name} (${req.user.role})`,
    });

    const populated = await BloodRequest.findById(request._id).populate(
      'requesterId',
      'name email phone'
    );

    res.status(200).json({
      success: true,
      message: `Request status changed to ${status}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  updateRequestStatus,
};
