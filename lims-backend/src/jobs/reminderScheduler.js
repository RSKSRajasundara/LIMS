const cron = require('node-cron');
const paymentService = require('../services/paymentService');
const notificationService = require('../services/notificationService');

// Schedule daily reminder job at 9:00 AM
function startReminderScheduler() {
  cron.schedule('0 9 * * *', async () => {
    console.log('Running daily payment reminder job...');
    
    try {
      // Get payments needing reminders (pending > 3 days)
      const payments = await paymentService.getPaymentsNeedingReminders();
      
      console.log(`Found ${payments.length} payments needing reminders`);
      
      // Send reminders
      for (const payment of payments) {
        try {
          await Promise.all([
            notificationService.sendPaymentReminderEmail(payment),
            notificationService.sendPaymentReminderSMS(payment),
          ]);
          console.log(`Reminder sent for payment ${payment.id}`);
        } catch (error) {
          console.error(`Failed to send reminder for payment ${payment.id}:`, error);
        }
      }
      
      console.log('Payment reminder job completed');
    } catch (error) {
      console.error('Error in payment reminder job:', error);
    }
  });

  console.log('Payment reminder scheduler started (runs daily at 9:00 AM)');
}

module.exports = { startReminderScheduler };