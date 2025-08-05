'use strict';

const nodemailer = require('nodemailer');

module.exports = () => ({
  
  async sendOtp(email, otp, username = 'User') {
    try {
      // Gmail SMTP Configuration
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"Blog App" <${process.env.EMAIL_FROM}>`,
        to: email,
        subject: '🔐 Your OTP Code - Blog App Verification',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">🔐 Email Verification</h1>
              <p style="margin: 10px 0 0; opacity: 0.9;">Blog App Authentication</p>
            </div>
            
            <div style="background: #f8f9fa; padding: 40px 30px; text-align: center;">
              <h2 style="color: #333; margin-bottom: 20px;">Hello ${username}!</h2>
              <p style="color: #666; font-size: 16px; margin-bottom: 30px;">
                Welcome to Blog App! Please verify your email address using the OTP code below:
              </p>
              
              <div style="background: white; padding: 25px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin: 20px 0;">
                <h1 style="font-size: 36px; color: #667eea; margin: 0; letter-spacing: 8px; font-weight: bold;">
                  ${otp}
                </h1>
              </div>
              
              <p style="color: #888; font-size: 14px; margin-top: 30px;">
                ⏰ This code will expire in <strong>10 minutes</strong><br>
                🔒 Keep this code secure and don't share with anyone
              </p>
            </div>
            
            <div style="background: #333; color: white; text-align: center; padding: 20px;">
              <p style="margin: 0; font-size: 14px; opacity: 0.8;">
                © 2024 Blog App. This is an automated message.
              </p>
            </div>
          </div>
        `
      };

      const result = await transporter.sendMail(mailOptions);
      console.log('OTP Email sent successfully:', result.messageId);
      return result;

    } catch (error) {
      console.error('Email sending failed:', error);
      throw new Error('Failed to send OTP email');
    }
  },

  async sendWelcomeEmail(email, username) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"Blog App" <${process.env.EMAIL_FROM}>`,
        to: email,
        subject: '🎉 Welcome to Blog App!',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">🎉 Welcome ${username}!</h1>
              <p style="margin: 10px 0 0; opacity: 0.9;">Your account is now verified</p>
            </div>
            
            <div style="background: #f8f9fa; padding: 40px 30px;">
              <h2 style="color: #333; margin-bottom: 20px;">Account Successfully Verified!</h2>
              <p style="color: #666; font-size: 16px; margin-bottom: 20px;">
                Your email has been verified successfully. You can now:
              </p>
              
              <ul style="color: #666; line-height: 1.8; text-align: left; max-width: 400px; margin: 0 auto;">
                <li>✅ Access your blog dashboard</li>
                <li>✅ Create and publish blog posts</li>
                <li>✅ Manage your profile</li>
                <li>✅ Connect with other bloggers</li>
              </ul>
              
              <div style="margin-top: 30px;">
                <a href="${process.env.CLIENT_URL}/login" 
                   style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                  Login Now
                </a>
              </div>
            </div>
            
            <div style="background: #333; color: white; text-align: center; padding: 20px;">
              <p style="margin: 0; font-size: 14px; opacity: 0.8;">
                © 2024 Blog App. Happy Blogging! 📝
              </p>
            </div>
          </div>
        `
      };

      const result = await transporter.sendMail(mailOptions);
      console.log('Welcome email sent successfully:', result.messageId);
      return result;

    } catch (error) {
      console.error('Welcome email sending failed:', error);
      throw new Error('Failed to send welcome email');
    }
  }

});

