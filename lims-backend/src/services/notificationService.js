const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    // Email transporter
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // SMS client - only initialize if credentials are provided
    this.smsClient = null;
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      try {
        const twilio = require('twilio');
        this.smsClient = twilio(
          process.env.TWILIO_ACCOUNT_SID,
          process.env.TWILIO_AUTH_TOKEN
        );
        console.log('✅ Twilio SMS service initialized');
      } catch (error) {
        console.log('⚠️  Twilio not configured - SMS notifications disabled');
      }
    } else {
      console.log('⚠️  Twilio credentials not found - SMS notifications disabled');
    }
  }

  // Send payment reminder email
  async sendPaymentReminderEmail(payment) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: payment.patient.user.email,
        subject: 'Payment Reminder - LIMS Laboratory',
        html: `
          <h2>Payment Reminder</h2>
          <p>Dear ${payment.patient.user.firstName} ${payment.patient.user.lastName},</p>
          <p>This is a friendly reminder that you have a pending payment:</p>
          <ul>
            <li><strong>Patient ID:</strong> ${payment.patient.patientId}</li>
            <li><strong>Test:</strong> ${payment.patientTest?.testType.name || 'N/A'}</li>
            <li><strong>Amount:</strong> LKR ${parseFloat(payment.amount).toFixed(2)}</li>
            <li><strong>Due Date:</strong> ${new Date(payment.createdAt).toLocaleDateString()}</li>
          </ul>
          <p>Please make the payment at your earliest convenience.</p>
          <p>Thank you,<br>LIMS Laboratory</p>
        `,
      };

      await this.emailTransporter.sendMail(mailOptions);
      console.log(`Email reminder sent to ${payment.patient.user.email}`);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  // Send payment reminder SMS
  async sendPaymentReminderSMS(payment) {
    if (!this.smsClient) {
      console.log('SMS service not configured');
      return false;
    }

    try {
      await this.smsClient.messages.create({
        body: `LIMS Lab: Payment reminder for ${payment.patient.user.firstName}. Amount: LKR ${parseFloat(payment.amount).toFixed(2)}. Test: ${payment.patientTest?.testType.name || 'N/A'}. Please pay soon.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: payment.patient.user.phoneNumber,
      });

      console.log(`SMS reminder sent to ${payment.patient.user.phoneNumber}`);
      return true;
    } catch (error) {
      console.error('Error sending SMS:', error);
      return false;
    }
  }

  // Send receipt email
  async sendReceiptEmail(payment, receiptUrl) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: payment.patient.user.email,
        subject: 'Payment Receipt - LIMS Laboratory',
        html: `
          <h2>Payment Received</h2>
          <p>Dear ${payment.patient.user.firstName} ${payment.patient.user.lastName},</p>
          <p>Thank you for your payment. Your receipt is attached.</p>
          <ul>
            <li><strong>Patient ID:</strong> ${payment.patient.patientId}</li>
            <li><strong>Test:</strong> ${payment.patientTest?.testType.name || 'N/A'}</li>
            <li><strong>Amount Paid:</strong> LKR ${parseFloat(payment.amount).toFixed(2)}</li>
            <li><strong>Payment Method:</strong> ${payment.paymentMethod}</li>
            <li><strong>Date:</strong> ${new Date().toLocaleDateString()}</li>
          </ul>
          <p>Thank you for choosing LIMS Laboratory.</p>
        `,
        attachments: receiptUrl ? [{
          filename: 'receipt.pdf',
          path: path.join(__dirname, '../../', receiptUrl),
        }] : [],
      };

      await this.emailTransporter.sendMail(mailOptions);
      console.log(`Receipt sent to ${payment.patient.user.email}`);
      return true;
    } catch (error) {
      console.error('Error sending receipt:', error);
      return false;
    }
  }
}

module.exports = new NotificationService();