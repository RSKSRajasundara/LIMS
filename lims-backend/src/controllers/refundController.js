const refundService = require('../services/refundService');

class RefundController {
  // Create refund
  async createRefund(req, res) {
    try {
      const { paymentId, amount, reason, notes } = req.body;
      
      const refund = await refundService.createRefund(paymentId, amount, reason, notes);
      
      res.status(201).json({
        success: true,
        message: 'Refund request created successfully',
        data: refund,
      });
    } catch (error) {
      console.error('Error creating refund:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create refund',
      });
    }
  }

  // Get all refunds
  async getAllRefunds(req, res) {
    try {
      const filters = {
        status: req.query.status,
        page: req.query.page || 1,
        limit: req.query.limit || 10,
      };

      const result = await refundService.getAllRefunds(filters);
      
      res.status(200).json({
        success: true,
        data: result.refunds,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error('Error fetching refunds:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch refunds',
      });
    }
  }

  // Approve refund
  async approveRefund(req, res) {
    try {
      const { id } = req.params;
      const processedBy = req.user.id; // From auth middleware

      const refund = await refundService.approveRefund(id, processedBy);
      
      res.status(200).json({
        success: true,
        message: 'Refund approved successfully',
        data: refund,
      });
    } catch (error) {
      console.error('Error approving refund:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to approve refund',
      });
    }
  }

  // Reject refund
  async rejectRefund(req, res) {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      const processedBy = req.user.id; // From auth middleware

      const refund = await refundService.rejectRefund(id, processedBy, notes);
      
      res.status(200).json({
        success: true,
        message: 'Refund rejected successfully',
        data: refund,
      });
    } catch (error) {
      console.error('Error rejecting refund:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to reject refund',
      });
    }
  }
}

module.exports = new RefundController();