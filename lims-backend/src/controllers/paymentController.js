const paymentService = require('../services/paymentService');
const receiptService = require('../services/receiptService');
const notificationService = require('../services/notificationService');

class PaymentController {
  // Create payment
  async createPayment(req, res) {
    try {
      const payment = await paymentService.createPayment(req.body);
      res.status(201).json({
        success: true,
        message: 'Payment created successfully',
        data: payment,
      });
    } catch (error) {
      console.error('Error creating payment:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create payment',
      });
    }
  }

  // Get all payments
  async getAllPayments(req, res) {
    try {
      const filters = {
        status: req.query.status,
        patientId: req.query.patientId,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        search: req.query.search,
        page: req.query.page || 1,
        limit: req.query.limit || 10,
      };

      // If user is a patient, only show their payments
      if (req.user.role === 'PATIENT') {
        filters.patientId = req.user.patient.id;
      }

      const result = await paymentService.getAllPayments(filters);
      res.status(200).json({
        success: true,
        data: result.payments,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error('Error fetching payments:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payments',
      });
    }
  }

  // Get payment by ID
  async getPaymentById(req, res) {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found',
        });
      }

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      console.error('Error fetching payment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payment',
      });
    }
  }

  // Update payment
  async updatePayment(req, res) {
    try {
      const payment = await paymentService.updatePayment(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Payment updated successfully',
        data: payment,
      });
    } catch (error) {
      console.error('Error updating payment:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update payment',
      });
    }
  }

  // Update payment status
  async updatePaymentStatus(req, res) {
    try {
      const { status } = req.body;
      const payment = await paymentService.getPaymentById(req.params.id);

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found',
        });
      }

      // Generate receipt if marking as completed (make it optional - don't block status update)
      let receiptUrl = null;
      if (status === 'COMPLETED') {
        try {
          receiptUrl = await receiptService.generateReceipt(payment);
          // Send receipt email
          await notificationService.sendReceiptEmail(payment, receiptUrl);
        } catch (error) {
          console.error('⚠️ Receipt generation failed (non-blocking):', error.message);
          // Continue with status update even if receipt fails
        }
      }

      const updatedPayment = await paymentService.updatePaymentStatus(
        req.params.id,
        status,
        receiptUrl
      );

      res.status(200).json({
        success: true,
        message: 'Payment status updated successfully',
        data: updatedPayment,
      });
    } catch (error) {
      console.error('Error updating payment status:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update payment status',
      });
    }
  }

  // Delete payment
  async deletePayment(req, res) {
    try {
      await paymentService.deletePayment(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Payment deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting payment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete payment',
      });
    }
  }

  // Get payment statistics
  async getPaymentStats(req, res) {
    try {
      const filters = {
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      };

      const stats = await paymentService.getPaymentStats(filters);
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching payment stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payment statistics',
      });
    }
  }

  // Generate receipt
  async generateReceipt(req, res) {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found',
        });
      }

      // If user is a patient, verify they own this payment
      if (req.user.role === 'PATIENT') {
        if (!req.user.patient || payment.patientId !== req.user.patient.id) {
          return res.status(403).json({
            success: false,
            message: 'You do not have permission to access this payment',
          });
        }
      }

      const receiptUrl = await receiptService.generateReceipt(payment);
      
      // Update payment with receipt URL
      await paymentService.updatePayment(req.params.id, { receiptUrl });

      res.status(200).json({
        success: true,
        message: 'Receipt generated successfully',
        data: { receiptUrl },
      });
    } catch (error) {
      console.error('Error generating receipt:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate receipt',
      });
    }
  }

  // Send payment reminder
  async sendReminder(req, res) {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found',
        });
      }

      if (payment.status !== 'PENDING') {
        return res.status(400).json({
          success: false,
          message: 'Can only send reminders for pending payments',
        });
      }

      // Send email and SMS
      await Promise.all([
        notificationService.sendPaymentReminderEmail(payment),
        notificationService.sendPaymentReminderSMS(payment),
      ]);

      res.status(200).json({
        success: true,
        message: 'Payment reminder sent successfully',
      });
    } catch (error) {
      console.error('Error sending reminder:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send payment reminder',
      });
    }
  }

  // Get daily revenue trend
  async getDailyRevenueTrend(req, res) {
    try {
      const days = parseInt(req.query.days) || 30;
      const trend = await paymentService.getDailyRevenueTrend(days);
      
      res.status(200).json({
        success: true,
        data: trend,
      });
    } catch (error) {
      console.error('Error fetching revenue trend:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch revenue trend',
      });
    }
  }
}

module.exports = new PaymentController();