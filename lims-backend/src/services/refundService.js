const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

class RefundService {
  // Create refund request
  async createRefund(paymentId, amount, reason, notes) {
    // Verify payment exists and amount is valid
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (amount > parseFloat(payment.amount)) {
      throw new Error('Refund amount cannot exceed payment amount');
    }

    if (payment.status === 'REFUNDED') {
      throw new Error('Payment has already been refunded');
    }

    return await prisma.refund.create({
      data: {
        paymentId,
        amount,
        reason,
        notes,
      },
      include: {
        payment: {
          include: {
            patient: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
  }

  // Get all refunds
  async getAllRefunds(filters = {}) {
    const { status, page = 1, limit = 10 } = filters;
    
    const where = {};
    if (status) where.status = status;

    const skip = (page - 1) * limit;

    const [refunds, total] = await Promise.all([
      prisma.refund.findMany({
        where,
        skip,
        take: parseInt(limit),
        include: {
          payment: {
            include: {
              patient: {
                include: {
                  user: true,
                },
              },
              patientTest: {
                include: {
                  testType: true,
                },
              },
            },
          },
          processor: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.refund.count({ where }),
    ]);

    return {
      refunds,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Approve refund
  async approveRefund(refundId, processedBy) {
    const refund = await prisma.refund.findUnique({
      where: { id: refundId },
      include: { payment: true },
    });

    if (!refund) {
      throw new Error('Refund not found');
    }

    if (refund.status !== 'PENDING') {
      throw new Error('Refund has already been processed');
    }

    // Update refund and payment in transaction
    return await prisma.$transaction(async (tx) => {
      const updatedRefund = await tx.refund.update({
        where: { id: refundId },
        data: {
          status: 'APPROVED',
          processedBy,
          updatedAt: new Date(),
        },
      });

      await tx.payment.update({
        where: { id: refund.paymentId },
        data: {
          status: 'REFUNDED',
          updatedAt: new Date(),
        },
      });

      return updatedRefund;
    });
  }

  // Reject refund
  async rejectRefund(refundId, processedBy, notes) {
    const refund = await prisma.refund.findUnique({
      where: { id: refundId },
    });

    if (!refund) {
      throw new Error('Refund not found');
    }

    if (refund.status !== 'PENDING') {
      throw new Error('Refund has already been processed');
    }

    return await prisma.refund.update({
      where: { id: refundId },
      data: {
        status: 'REJECTED',
        processedBy,
        notes,
        updatedAt: new Date(),
      },
    });
  }
}

module.exports = new RefundService();