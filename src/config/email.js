// ============================================================
// Email Service
// ============================================================
// Handles all email sending operations using Nodemailer.
// Configured for Gmail SMTP with app-specific passwords.

const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * Send fine notification email
 * @param {String} userEmail - Recipient email
 * @param {String} userName - User name
 * @param {String} bookTitle - Book title
 * @param {Number} lateFine - Late fine amount
 * @param {Number} damageFine - Damage fine amount
 * @param {Number} totalFine - Total fine amount
 * @returns {Promise<Boolean>} Success status
 */
const sendFineNotification = async (userEmail, userName, bookTitle, lateFine, damageFine, totalFine) => {
  try {
    const displayName = userName || 'Reader';
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'Fine Notification - Library Management System',
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px;">
              <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
                Fine Notification
              </h2>
              
              <p>Dear ${displayName},</p>
              
              <p>We are writing to inform you about the fine incurred on the book you borrowed from our library.</p>
              
              <div style="background-color: #ecf0f1; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Book Title:</strong> ${bookTitle}</p>
                <p><strong>Late Fine:</strong> Rs. ${lateFine.toFixed(2)}</p>
                <p><strong>Damage Fine:</strong> Rs. ${damageFine.toFixed(2)}</p>
                <p style="border-top: 1px solid #bdc3c7; padding-top: 10px; margin-top: 10px;">
                  <strong>Total Fine:</strong> Rs. ${totalFine.toFixed(2)}
                </p>
              </div>
              
              <p>Please settle the fine at your earliest convenience. Visit your account dashboard to view more details.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #7f8c8d;">
                <p>Library Management System</p>
                <p>This is an automated email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Fine notification email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending fine notification email:', error.message);
    return false;
  }
};

/**
 * Send book issue confirmation email
 * @param {String} userEmail - Recipient email
 * @param {String} userName - User name
 * @param {String} bookTitle - Book title
 * @param {String} issueDate - Issue date
 * @param {String} dueDate - Due date
 * @returns {Promise<Boolean>} Success status
 */
const sendBookIssueConfirmation = async (userEmail, userName, bookTitle, issueDate, dueDate) => {
  try {
    const displayName = userName || 'Reader';
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'Book Issue Confirmation - Library Management System',
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px;">
              <h2 style="color: #27ae60; border-bottom: 2px solid #27ae60; padding-bottom: 10px;">
                Book Issue Confirmation
              </h2>
              
              <p>Dear ${displayName},</p>
              
              <p>Thank you for borrowing from our library. Here are your book details:</p>
              
              <div style="background-color: #d5f4e6; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Book Title:</strong> ${bookTitle}</p>
                <p><strong>Issue Date:</strong> ${issueDate}</p>
                <p><strong>Due Date:</strong> ${dueDate}</p>
              </div>
              
              <p style="color: #e74c3c;"><strong>Important:</strong> Please return the book by the due date to avoid late charges.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #7f8c8d;">
                <p>Library Management System</p>
                <p>This is an automated email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Book issue confirmation email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending book issue confirmation email:', error.message);
    return false;
  }
};

/**
 * Send book return confirmation email
 * @param {String} userEmail - Recipient email
 * @param {String} userName - User name
 * @param {String} bookTitle - Book title
 * @param {Number} totalFine - Total fine amount
 * @returns {Promise<Boolean>} Success status
 */
const sendBookReturnConfirmation = async (userEmail, userName, bookTitle, totalFine) => {
  try {
    const displayName = userName || 'Reader';
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'Book Return Confirmation - Library Management System',
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px;">
              <h2 style="color: #3498db; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
                Book Return Confirmation
              </h2>
              
              <p>Dear ${displayName},</p>
              
              <p>Thank you for returning the book to our library.</p>
              
              <div style="background-color: #e8f8f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Book Title:</strong> ${bookTitle}</p>
                <p><strong>Return Date:</strong> ${new Date().toISOString().split('T')[0]}</p>
                ${totalFine > 0 ? `<p style="color: #e74c3c;"><strong>Fine Amount:</strong> Rs. ${totalFine.toFixed(2)}</p>` : '<p style="color: #27ae60;"><strong>No Fine</strong> - Thank you for returning on time!</p>'}
              </div>
              
              <p>Visit your account dashboard to view your complete borrowing history and any pending fines.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #7f8c8d;">
                <p>Library Management System</p>
                <p>This is an automated email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Book return confirmation email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending book return confirmation email:', error.message);
    return false;
  }
};

module.exports = {
  sendFineNotification,
  sendBookIssueConfirmation,
  sendBookReturnConfirmation
};
