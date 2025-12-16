const fs = require('fs').promises;
const path = require('path');
const handlebars = require('handlebars');
const puppeteer = require('puppeteer');

// Register Handlebars helpers globally
handlebars.registerHelper('eq', function (a, b) {
  return a === b;
});

handlebars.registerHelper('ne', function (a, b) {
  return a !== b;
});

class ReceiptService {
  async generateReceipt(payment) {
    try {
      // Load template
      const templatePath = path.join(__dirname, '../templates/receipt.hbs');
      const templateHtml = await fs.readFile(templatePath, 'utf-8');
      const template = handlebars.compile(templateHtml);

      // Prepare data
      const receiptData = {
        receiptNumber: `RCP-${new Date().getFullYear()}-${String(payment.id).substring(0, 6).toUpperCase()}`,
        date: new Date().toLocaleDateString(),
        patient: {
          name: `${payment.patient.user.firstName} ${payment.patient.user.lastName}`,
          patientId: payment.patient.patientId,
          email: payment.patient.user.email,
          phone: payment.patient.user.phoneNumber,
        },
        test: payment.patientTest ? {
          name: payment.patientTest.testType.name,
          description: payment.patientTest.testType.description,
        } : null,
        amount: parseFloat(payment.amount).toFixed(2),
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        company: {
          name: process.env.COMPANY_NAME || 'LIMS Laboratory',
          address: process.env.COMPANY_ADDRESS || '123 Lab Street, Colombo',
          phone: process.env.COMPANY_PHONE || '+94-11-1234567',
          email: process.env.COMPANY_EMAIL || 'info@lims.com',
        },
      };

      const html = template(receiptData);

      // Generate PDF
      const browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfDir = path.join(__dirname, '../../uploads/receipts');
      await fs.mkdir(pdfDir, { recursive: true });

      const pdfPath = path.join(pdfDir, `receipt-${payment.id}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
      });

      await browser.close();

      return `/uploads/receipts/receipt-${payment.id}.pdf`;
    } catch (error) {
      console.error('Error generating receipt:', error);
      console.error('Error details:', error.stack);
      throw new Error(`Failed to generate receipt: ${error.message}`);
    }
  }
}

module.exports = new ReceiptService();