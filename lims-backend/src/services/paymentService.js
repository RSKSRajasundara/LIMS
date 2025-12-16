const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

class PaymentService {
  // Create payment
  async createPayment(data) {
    return await prisma.payment.create({
      data,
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
    });
  }

  // Get all payments with filters
  async getAllPayments(filters = {}) {
    const { status, patientId, startDate, endDate, search, page = 1, limit = 10 } = filters;
    
    const where = {};
    if (status) where.status = status;
    if (patientId) where.patientId = patientId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    
    // Add search functionality for patient name, patient ID, test name, transaction ID
    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        {
          patient: {
            OR: [
              { patientId: { contains: searchTerm, mode: 'insensitive' } },
              { user: { firstName: { contains: searchTerm, mode: 'insensitive' } } },
              { user: { lastName: { contains: searchTerm, mode: 'insensitive' } } },
              { user: { email: { contains: searchTerm, mode: 'insensitive' } } },
            ]
          }
        },
        {
          patientTest: {
            testType: {
              name: { contains: searchTerm, mode: 'insensitive' }
            }
          }
        },
        { transactionId: { contains: searchTerm, mode: 'insensitive' } },
        { id: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: parseInt(limit),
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
          refunds: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get payment by ID
  async getPaymentById(id) {
    return await prisma.payment.findUnique({
      where: { id },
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
        refunds: true,
      },
    });
  }

  // Update payment
  async updatePayment(id, data) {
    return await prisma.payment.update({
      where: { id },
      data,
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
    });
  }

  // Update payment status
  async updatePaymentStatus(id, status, receiptUrl = null) {
    const data = { status, updatedAt: new Date() };
    if (receiptUrl) data.receiptUrl = receiptUrl;
    
    return await prisma.payment.update({
      where: { id },
      data,
    });
  }

  // Delete payment
  async deletePayment(id) {
    return await prisma.payment.delete({
      where: { id },
    });
  }

  // Get payment statistics
  async getPaymentStats(filters = {}) {
    const { startDate, endDate } = filters;
    
    const where = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [totalRevenue, pendingAmount, completedPayments, pendingPayments, paymentsByMethod] = await Promise.all([
      prisma.payment.aggregate({
        where: { ...where, status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { ...where, status: 'PENDING' },
        _sum: { amount: true },
      }),
      prisma.payment.count({
        where: { ...where, status: 'COMPLETED' },
      }),
      prisma.payment.count({
        where: { ...where, status: 'PENDING' },
      }),
      prisma.payment.groupBy({
        by: ['paymentMethod'],
        where,
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return {
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingAmount: pendingAmount._sum.amount || 0,
      completedPayments,
      pendingPayments,
      averagePayment: completedPayments > 0 ? (totalRevenue._sum.amount || 0) / completedPayments : 0,
      paymentsByMethod,
    };
  }

  // Get payments needing reminders (pending > 3 days)
  async getPaymentsNeedingReminders() {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    return await prisma.payment.findMany({
      where: {
        status: 'PENDING',
        createdAt: {
          lte: threeDaysAgo,
        },
      },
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
    });
  }

  // Get daily revenue trend
  async getDailyRevenueTrend(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const payments = await prisma.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        amount: true,
        createdAt: true,
      },
    });

    // Group by date
    const dailyRevenue = {};
    payments.forEach(payment => {
      const date = payment.createdAt.toISOString().split('T')[0];
      if (!dailyRevenue[date]) {
        dailyRevenue[date] = 0;
      }
      dailyRevenue[date] += parseFloat(payment.amount);
    });

    // Fill in missing dates with zero values
    const result = [];
    const currentDate = new Date(startDate);
    const today = new Date();
    
    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        amount: dailyRevenue[dateStr] || 0,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return result;
  }
}

module.exports = new PaymentService();