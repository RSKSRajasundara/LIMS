# Laboratory Information Management System (LIMS)
## User Manual v1.0

**Last Updated:** December 13, 2025  
**System Version:** 1.0.0

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Overview](#2-system-overview)
3. [Getting Started](#3-getting-started)
4. [User Roles](#4-user-roles)
5. [Administrator Guide](#5-administrator-guide)
6. [Technician Guide](#6-technician-guide)
7. [Patient Portal Guide](#7-patient-portal-guide)
8. [Troubleshooting](#8-troubleshooting)
9. [FAQs](#9-faqs)
10. [Contact Support](#10-contact-support)

---

## 1. Introduction

### 1.1 About LIMS
The Laboratory Information Management System (LIMS) is a comprehensive platform designed to streamline laboratory operations, including patient management, test ordering, inventory control, payment processing, and report generation.

### 1.2 Key Features
- **Patient Management:** Register and manage patient records
- **Test Management:** Order, process, and validate laboratory tests
- **Inventory Control:** Track chemicals, reagents, and consumables
- **Payment Processing:** Handle payments with multiple methods (Cash, Card, Bank Transfer)
- **Report Generation:** Automated PDF report generation with unique Test IDs
- **Analytics Dashboard:** Real-time metrics and performance tracking
- **Role-Based Access:** Secure access control for Admins, Technicians, and Patients

### 1.3 System Requirements
- **Browser:** Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
- **Internet Connection:** Stable broadband connection
- **Screen Resolution:** 1280x720 minimum (1920x1080 recommended)

---

## 2. System Overview

### 2.1 Architecture
- **Frontend:** React 18.3.1 with React Router
- **Backend:** Node.js with Express
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT-based secure authentication

### 2.2 Core Modules
1. **Dashboard:** Real-time system overview
2. **User Management:** Manage staff and patient accounts
3. **Test Management:** Handle test orders and results
4. **Inventory Management:** Track laboratory supplies
5. **Payment Management:** Process and track payments
6. **Report Generation:** Generate and download test reports
7. **Analytics:** View system metrics and trends

---

## 3. Getting Started

### 3.1 Accessing the System

1. Open your web browser
2. Navigate to: `http://localhost:3000` (or your deployment URL)
3. You will see the login screen

### 3.2 First-Time Login

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin123`

⚠️ **Important:** Change the default password immediately after first login.

### 3.3 Login Process

1. Enter your username (case-insensitive)
2. Enter your password
3. Click "Login" button
4. You will be redirected to your role-specific dashboard

### 3.4 Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character

---

## 4. User Roles

### 4.1 Administrator (ADMIN)
**Capabilities:**
- Full system access
- Manage users (create, edit, delete)
- Manage test types and pricing
- Manage inventory and suppliers
- View all payments and analytics
- Generate system reports
- Configure system settings

### 4.2 Technician (TECHNICIAN)
**Capabilities:**
- Process assigned tests
- Update test results
- Validate completed tests
- Generate test reports
- View inventory levels
- Update test status (PENDING → PROCESSING → COMPLETED)

### 4.3 Patient (PATIENT)
**Capabilities:**
- View own test results
- Download test reports
- View payment history
- Update personal information
- View test status

---

## 5. Administrator Guide

### 5.1 Dashboard Overview

Upon login, administrators see:
- **Total Patients:** Number of registered patients
- **Total Tests:** All tests in the system
- **Pending Tests:** Tests requiring attention
- **Staff Members:** Active technicians
- **Quick Stats:** Active users, completed tests today, pending validation
- **System Status:** API connection, database status

### 5.2 User Management

#### 5.2.1 Creating a New User

1. Navigate to **Admin → Users**
2. Click **"+ Add User"** button
3. Fill in the form:
   - **First Name:** User's first name
   - **Last Name:** User's last name
   - **Username:** Unique username (will be used for login)
   - **Email:** Valid email address
   - **Phone Number:** Contact number
   - **Password:** Secure password
   - **Role:** Select ADMIN, TECHNICIAN, or PATIENT
   - **Status:** ACTIVE or INACTIVE
4. Click **"Create User"**

#### 5.2.2 Creating Admin via API

**Using Postman:**

```http
POST http://localhost:5000/api/v1/auth/register
Content-Type: application/json

{
  "username": "newadmin",
  "password": "SecurePass123!",
  "role": "ADMIN",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@lab.com",
  "phoneNumber": "+94771234567"
}
```

#### 5.2.3 Editing User Information

1. Go to **Admin → Users**
2. Find the user in the table
3. Click the **Edit (pencil)** icon
4. Update the required fields
5. Click **"Update User"**

#### 5.2.4 Deactivating Users

1. Navigate to user list
2. Click the **Edit** button
3. Change **Status** to "INACTIVE"
4. Save changes

### 5.3 Test Type Management

#### 5.3.1 Adding a New Test Type

1. Go to **Admin → Tests**
2. Click **"Test Types"** tab
3. Click **"+ Add Test Type"**
4. Fill in the details:
   - **Test Name:** e.g., "Full Blood Count (FBC)"
   - **Description:** Brief description of the test
   - **Fee (LKR):** Test cost (e.g., 1200.00)
   - **Unit:** Measurement unit (e.g., "units", "cells/μL")
   - **Reference Range:** Normal range (e.g., "4.5-5.5")
   - **Result Format:** e.g., "Numeric", "Text"
5. **Link Inventory Items** (Optional):
   - Click "Add Chemical"
   - Select inventory item
   - Enter quantity per test
   - Mark as required if necessary
6. Click **"Create Test Type"**

#### 5.3.2 Editing Test Types

1. Navigate to Test Types table
2. Click **Edit** button
3. Modify details or chemical linkages
4. Click **"Update Test Type"**

#### 5.3.3 Test Type Examples

Current test types:
- **Blood Glucose:** LKR 500
- **Full Blood Count (FBC):** LKR 1,200
- **Liver Function Test (LFT):** LKR 2,000
- **Kidney Function Test (KFT):** LKR 2,200
- **Lipid Profile:** LKR 2,500
- **Urine Full Report (UFR):** LKR 600
- **Blood Grouping:** LKR 800
- **Serum Electrolytes:** LKR 1,800
- **PCR Test:** LKR 9,000

### 5.4 Inventory Management

#### 5.4.1 Adding Inventory Items

1. Go to **Admin → Inventory**
2. Click **"+ Add Inventory Item"**
3. Fill in the form:
   - **Item Code:** Unique code (e.g., CHEM-001)
   - **Name:** Item name
   - **Category:** CHEMICAL, REAGENT, CONSUMABLE, etc.
   - **Quantity:** Current stock level
   - **Unit:** ml, strips, units, etc.
   - **Minimum Stock:** Alert threshold
   - **Reorder Level:** When to reorder
   - **Unit Price:** Cost per unit (optional)
   - **Supplier:** Select from dropdown
   - **Expiry Date:** Item expiration date
   - **Lot Number:** Batch identifier
4. Click **"Add Item"**

#### 5.4.2 Managing Stock Levels

**Quick Adjust:**
- Use **−** button to decrease by 1 unit
- Use **+** button to increase by 1 unit

**Bulk Adjust:**
1. Click **Edit** button on inventory item
2. Update quantity field
3. Save changes

#### 5.4.3 Viewing Alerts

The system automatically generates alerts for:
- **Low Stock:** Items below minimum stock level
- **Expiring Soon:** Items expiring within 30 days
- **Expired:** Items past expiry date

View alerts in the **Alerts** column (shows count with warning icon).

#### 5.4.4 Managing Suppliers

1. Go to **Admin → Suppliers**
2. Click **"+ Add Supplier"**
3. Enter supplier details:
   - Name
   - Contact person
   - Email
   - Phone
   - Address
4. Click **"Create Supplier"**

**Existing Suppliers:**
- Hemas Diagnostics
- DIMO Labs
- Aguila Scientific
- Roche Suppliers
- Access Labs
- Abbott Sri Lanka
- Genetech

### 5.5 Patient Test Management

#### 5.5.1 Creating a New Test Order

1. Navigate to **Admin → Tests**
2. Click **"Patient Tests"** tab
3. Click **"+ Add Patient Test"**
4. Select:
   - **Patient:** Choose from dropdown
   - **Test Type:** Select test
   - **Technician:** Assign technician (optional)
   - **Referred By:** Doctor name (optional)
5. Click **"Create Test"**

**Automatic Actions:**
- System generates Test ID: **TID-00001**, **TID-00002**, etc.
- Payment is automatically created with test fee
- Payment status set to COMPLETED (upfront payment model)
- Test status set to PENDING

#### 5.5.2 Test Workflow

```
PENDING → PROCESSING → COMPLETED → VALIDATED
```

- **PENDING:** Test ordered, awaiting technician
- **PROCESSING:** Technician is working on the test
- **COMPLETED:** Results entered, awaiting validation
- **VALIDATED:** Approved, report generated

#### 5.5.3 Viewing Test Details

1. Click **View (eye icon)** on any test
2. See complete information:
   - Test ID (TID-XXXXX)
   - Patient details
   - Test type and fee
   - Current status
   - Assigned technician
   - Results (if available)
   - Payment information

### 5.6 Payment Management

#### 5.6.1 Viewing Payments

1. Go to **Admin → Payments**
2. View list of all payments with:
   - Payment ID
   - Patient name
   - Test type
   - Amount (LKR)
   - Payment method
   - Status
   - Date

#### 5.6.2 Filtering Payments

Use filters to find specific payments:
- **Date Range:** Start and end date
- **Payment Method:** CASH, CARD, BANK_TRANSFER
- **Status:** COMPLETED, PENDING, FAILED, REFUNDED

#### 5.6.3 Processing Refunds

1. Locate payment in the list
2. Click **Refund** button
3. Enter refund reason
4. Confirm refund
5. Payment status changes to REFUNDED

### 5.7 Payment Analytics

#### 5.7.1 Viewing Analytics

1. Navigate to **Admin → Payment Analytics**
2. View key metrics:
   - **Total Revenue:** All-time revenue
   - **Completed Payments:** Number of successful payments
   - **Average Payment:** Mean payment amount
   - **Revenue Trend:** Chart showing daily revenue

#### 5.7.2 Customizing Date Range

1. Enter **Start Date** and **End Date**
2. Click **Apply Filters**
3. Click **Reset** to clear filters

#### 5.7.3 Exporting Payment Report

1. Click **Export to CSV** button
2. File downloads as: `Payment-Report-2025-12-13.csv`

**Report Contents:**
- No. (sequential)
- Test ID (TID-XXXXX)
- Test Name
- Patient Name
- Patient ID
- Amount (LKR)
- Payment Method
- Payment Status
- Transaction ID
- Payment Date
- Notes
- **TOTAL PAYMENTS** count
- **TOTAL AMOUNT** calculated
- Report generation timestamp

### 5.8 Report Generation

#### 5.8.1 Generating Test Reports

**Automatic Generation:**
- When test status changes to VALIDATED
- Admin or technician clicks **"Generate Report"**

**Manual Generation:**
1. Go to test details
2. Click **"Generate & Download Report"** button
3. System creates PDF report
4. Report downloads as: `Report-TID-00001.pdf`

#### 5.8.2 Report Contents

Each report includes:
- Laboratory header and logo
- **Test Information:**
  - Type (e.g., Liver Function Test)
  - **Test ID:** TID-00001 (formatted with blue badge)
  - Test date
  - Completion date
  - Technician name
- **Patient Information:**
  - Full name
  - Patient ID
  - Age/DOB
  - Gender
  - Contact details
- **Test Results:**
  - Parameter names
  - Values
  - Units
  - Reference ranges
- **Footer:**
  - Signature lines
  - Contact information
  - Report generation date

#### 5.8.3 Downloading Existing Reports

1. Navigate to test with VALIDATED status
2. Click **Download** icon (if report already generated)
3. Report opens in new tab or downloads

### 5.9 System Configuration

#### 5.9.1 Changing Password

1. Click on your profile icon (top right)
2. Select **"Change Password"**
3. Enter:
   - Current password
   - New password
   - Confirm new password
4. Click **"Update Password"**

#### 5.9.2 User Settings

1. Go to profile settings
2. Update:
   - Display name
   - Email notifications preferences
   - Dashboard preferences

---

## 6. Technician Guide

### 6.1 Technician Dashboard

Upon login, technicians see:
- **Assigned Tests:** Tests assigned to them
- **Pending Tests:** Tests waiting to be processed
- **Completed Today:** Tests finished today
- **Quick Actions:** Start processing, view results

### 6.2 Processing Tests

#### 6.2.1 Starting a Test

1. Go to **Tests → Assigned to Me**
2. Find test with **PENDING** status
3. Click **Start Processing** (play icon)
4. Test status changes to **PROCESSING**

**Automatic Inventory Deduction:**
- System checks linked chemicals
- Deducts required quantities from inventory
- Example: FBC test deducts:
  - EDTA: 2 mL
  - Diluent: 5 mL
  - Lyse Reagent: 1 mL

#### 6.2.2 Entering Test Results

1. Click **Add Results** (flask icon)
2. Enter results in the form:
   - For **Numeric Results:** Enter values with units
   - For **Text Results:** Enter observations
3. Click **"Save Results"**
4. Test status changes to **COMPLETED**

**Example - FBC Results Entry:**
```
WBC: 7.5 x10³/μL
RBC: 4.8 x10⁶/μL
Hemoglobin: 14.2 g/dL
Hematocrit: 42 %
Platelets: 250 x10³/μL
```

#### 6.2.3 Editing Results

1. Click **View/Edit Results** (eye icon)
2. Modify values as needed
3. Click **"Update Results"**

### 6.3 Validating Tests

#### 6.3.1 Validation Process

1. Review test with **COMPLETED** status
2. Verify all results are correct
3. Click **Validate Test** (clipboard-check icon)
4. Test status changes to **VALIDATED**
5. System generates PDF report automatically

#### 6.3.2 Validation Checklist

Before validating, ensure:
- ✅ All parameters have values
- ✅ Values are within reasonable ranges
- ✅ Units are correct
- ✅ No data entry errors
- ✅ Patient information is correct

### 6.4 Inventory Monitoring

#### 6.4.1 Checking Stock Levels

1. Go to **Inventory** section
2. View current stock for each item
3. Check alerts for:
   - Low stock items (red badge)
   - Expiring soon items (yellow badge)

#### 6.4.2 Reporting Inventory Issues

If you notice:
- Expired items
- Damaged materials
- Incorrect quantities

**Action:** Notify administrator immediately via:
- System notes
- Direct communication
- Incident report

---

## 7. Patient Portal Guide

### 7.1 Patient Dashboard

Patients see:
- **My Tests:** List of all their tests
- **Test Results:** Available results
- **Payment History:** All payments made
- **Profile:** Personal information

### 7.2 Viewing Test Results

#### 7.2.1 Accessing Results

1. Log in to patient portal
2. Go to **My Tests**
3. Tests with **VALIDATED** status show results

#### 7.2.2 Understanding Test Status

- **PENDING:** Test ordered, not yet started
- **PROCESSING:** Test is being performed
- **COMPLETED:** Results available, awaiting validation
- **VALIDATED:** Final results approved by technician

### 7.3 Downloading Reports

1. Find test with **VALIDATED** status
2. Click **Download Report** button
3. PDF report downloads: `Report-TID-00001.pdf`
4. Open with PDF reader

### 7.4 Viewing Payment History

1. Navigate to **Payments** section
2. View all transactions:
   - Payment date
   - Test name
   - Amount paid (LKR)
   - Payment method
   - Transaction ID
   - Receipt

### 7.5 Updating Profile

1. Click **Profile** or profile icon
2. Update:
   - Phone number
   - Email address
   - Emergency contact
3. Click **"Save Changes"**

⚠️ **Note:** Cannot change name or date of birth. Contact administrator for these changes.

---

## 8. Troubleshooting

### 8.1 Login Issues

**Problem:** "Invalid credentials" error

**Solutions:**
1. ✅ Verify username is correct (case-insensitive)
2. ✅ Check password carefully
3. ✅ Clear browser cache and cookies
4. ✅ Try different browser
5. ✅ Reset password via admin

**Problem:** Account locked

**Solution:** Contact system administrator to reactivate account

### 8.2 Test Processing Issues

**Problem:** Cannot start test processing

**Possible Causes:**
- Test not assigned to you
- Insufficient inventory
- Test already in progress

**Solutions:**
1. Check test assignment
2. Verify inventory levels for required chemicals
3. Refresh page
4. Contact supervisor

**Problem:** Inventory deduction failed

**Solution:**
1. Check if linked chemicals are available
2. Verify inventory quantities
3. Notify administrator if items are out of stock

### 8.3 Report Generation Issues

**Problem:** Report generation fails

**Solutions:**
1. Ensure test status is COMPLETED
2. Verify all results are entered
3. Check internet connection
4. Refresh page and try again
5. Contact IT support if problem persists

**Problem:** Report download not starting

**Solutions:**
1. Check browser pop-up blocker settings
2. Allow downloads from site
3. Try different browser
4. Check download folder permissions

### 8.4 Payment Issues

**Problem:** Payment not showing in system

**Solution:**
- Wait 5 minutes for system sync
- Refresh payment page
- Contact administrator with transaction details

**Problem:** Cannot export payment report

**Solutions:**
1. Check if any payments exist in selected date range
2. Clear filters and try again
3. Ensure browser allows file downloads
4. Try different browser

### 8.5 Performance Issues

**Problem:** System is slow

**Solutions:**
1. Check internet connection speed
2. Close unnecessary browser tabs
3. Clear browser cache
4. Restart browser
5. Check with IT if problem persists for all users

**Problem:** Page not loading

**Solutions:**
1. Refresh page (F5 or Ctrl+R)
2. Check if backend server is running
3. Verify internet connection
4. Try accessing from different device
5. Contact system administrator

---

## 9. FAQs

### 9.1 General Questions

**Q: What browsers are supported?**  
A: Chrome 90+, Firefox 88+, Microsoft Edge 90+, Safari 14+. We recommend using the latest version of Chrome for best performance.

**Q: Can I access the system from mobile devices?**  
A: Yes, the system is mobile-responsive. However, for data entry and complex tasks, we recommend using a desktop or laptop.

**Q: How often is data backed up?**  
A: The database is backed up automatically every 24 hours. Critical data is backed up in real-time.

**Q: Is my data secure?**  
A: Yes. The system uses JWT authentication, encrypted passwords, role-based access control, and HTTPS for data transmission.

### 9.2 Test Management

**Q: What does the Test ID format mean?**  
A: Test IDs follow the format **TID-XXXXX** where XXXXX is a sequential 5-digit number (e.g., TID-00001, TID-00002). This replaces the old UUID format.

**Q: How long does it take to process a test?**  
A: Processing time varies by test type:
- Blood Glucose: ~30 minutes
- FBC: ~45 minutes
- LFT/KFT: 2-3 hours
- PCR: 4-6 hours

**Q: Can I cancel a test order?**  
A: Yes, administrators can cancel tests in PENDING status. Contact your administrator. Refunds may apply.

**Q: Why is inventory automatically deducted?**  
A: To maintain accurate stock levels and prevent tests from failing due to missing materials. Each test type has pre-defined chemical requirements.

### 9.3 Inventory Management

**Q: What happens when inventory reaches minimum stock?**  
A: The system displays a "Low Stock" alert (red badge) in the inventory list. Administrators receive notifications to reorder.

**Q: How are expiry dates monitored?**  
A: System checks expiry dates daily:
- **30 days before expiry:** "Expiring Soon" warning (yellow badge)
- **Past expiry:** "Expired" alert (red badge)

**Q: Can I manually adjust inventory?**  
A: Yes, administrators and authorized staff can use the + / - buttons for quick adjustments or edit the quantity directly.

### 9.4 Payments & Billing

**Q: When are patients charged?**  
A: Patients are charged immediately when a test is ordered (upfront payment model). Payment is auto-created with status COMPLETED.

**Q: What payment methods are accepted?**  
A: CASH, CARD (credit/debit), and BANK_TRANSFER.

**Q: How do refunds work?**  
A: Administrators can process refunds from the Payment Management page. Refund reasons are logged for audit purposes.

**Q: Can I get a payment receipt?**  
A: Yes, receipts are auto-generated for each payment and can be downloaded from the payment history.

### 9.5 Reports

**Q: Where are test reports stored?**  
A: PDF reports are stored on the server in `/lims-backend/reports/` directory and can be downloaded anytime.

**Q: Can I regenerate a report?**  
A: Yes, click the "Generate Report" button again. The old report will be overwritten with the new one.

**Q: How long are reports kept?**  
A: Reports are kept indefinitely unless manually deleted by an administrator. We recommend archiving old reports periodically.

**Q: Can I customize report templates?**  
A: Yes, administrators can modify the report template in `/lims-backend/src/templates/test-report.hbs`.

---

## 10. Contact Support

### 10.1 Technical Support

**For system issues, bugs, or technical questions:**

📧 **Email:** support@labmanagement.com  
📞 **Phone:** +94 11 234 5678  
🕐 **Hours:** Monday - Friday, 8:00 AM - 5:00 PM

### 10.2 Training & Documentation

**For user training or documentation requests:**

📧 **Email:** training@labmanagement.com  
📞 **Phone:** +94 11 234 5679

### 10.3 Emergency Contact

**For urgent system outages (24/7):**

📞 **Emergency Hotline:** +94 77 123 4567

### 10.4 Feedback & Suggestions

We welcome your feedback to improve the system:

📧 **Email:** feedback@labmanagement.com  
📝 **Online Form:** Available in the system under Help → Submit Feedback

---

## Appendix A: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + /` | Open search |
| `Ctrl + K` | Quick navigation |
| `Esc` | Close modal/popup |
| `Alt + D` | Go to Dashboard |
| `Alt + T` | Go to Tests |
| `Alt + I` | Go to Inventory |
| `Alt + P` | Go to Payments |

---

## Appendix B: Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| AUTH-401 | Unauthorized access | Re-login required |
| INV-404 | Inventory item not found | Check item code |
| TEST-409 | Test already processing | Wait for current process |
| PAY-500 | Payment processing error | Contact support |
| DB-503 | Database unavailable | Contact IT immediately |

---

## Appendix C: System Limits

| Resource | Limit | Notes |
|----------|-------|-------|
| Users | Unlimited | Performance tested up to 10,000 users |
| Tests per day | 1,000 | Can be increased with server upgrade |
| Inventory items | 10,000 | Current: 20 items |
| File upload size | 10 MB | For attachments |
| Report generation | 5 minutes timeout | Complex reports may take longer |

---

## Appendix D: Data Retention Policy

| Data Type | Retention Period | Archive |
|-----------|-----------------|---------|
| Test records | 7 years | After 7 years, archived offline |
| Payment records | 10 years | Legal requirement |
| Inventory transactions | 5 years | Archived annually |
| User audit logs | 2 years | Then deleted |
| System logs | 90 days | Then overwritten |

---

## Document Information

**Document Version:** 1.0  
**Last Updated:** December 13, 2025  
**Prepared By:** LIMS Development Team  
**Approved By:** Laboratory Management  
**Next Review Date:** March 13, 2026

---

## Revision History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2025-12-13 | Initial release | LIMS Team |

---

**END OF USER MANUAL**
