'use strict';

const jwt = require('jsonwebtoken');

module.exports = {
  
  // Custom Register with OTP and Email
  async register(ctx) {
    try {
      const { email, username, password } = ctx.request.body;

      // Validation
      if (!email || !username || !password) {
        return ctx.badRequest('Email, username, and password are required');
      }

      // Check if user already exists
      const existingUser = await strapi.query('plugin::users-permissions.user').findOne({
        where: { email }
      });

      if (existingUser) {
        return ctx.badRequest('User already exists with this email');
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000);

      // Get authenticated role
      const authenticatedRole = await strapi.query('plugin::users-permissions.role').findOne({
        where: { type: 'authenticated' }
      });

      // Use Strapi's built-in user creation (handles password hashing)
      const newUser = await strapi.plugins['users-permissions'].services.user.add({
        email,
        username,
        password, // Plain password - Strapi will hash it properly
        role: authenticatedRole.id,
        confirmed: false,
        blocked: false
      });

      // Update with custom fields
      await strapi.entityService.update('plugin::users-permissions.user', newUser.id, {
        data: {
          otp: otp,
          isVerified: false,
          isSuspended: false
        }
      });

      // Send OTP email
      try {
        await strapi.service('api::email.email').sendOtp(email, otp, username);
        
        ctx.send({
          message: 'Registration successful! OTP sent to your email.',
          email: email
          // Remove otp from response in production
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
        // User created but email failed
        ctx.send({
          message: 'Registration successful! But email sending failed. Your OTP is: ' + otp,
          email: email,
          otp: otp // Fallback for email failure
        });
      }

    } catch (error) {
      console.error('Registration error:', error);
      ctx.badRequest('Registration failed', { error: error.message });
    }
  },

  // Custom Login
  async login(ctx) {
    try {
      const { identifier, password } = ctx.request.body;

      if (!identifier || !password) {
        return ctx.badRequest('Email and password are required');
      }

      // Find user by email
      const user = await strapi.query('plugin::users-permissions.user').findOne({
        where: { email: identifier },
        populate: ['role']
      });

      if (!user) {
        return ctx.badRequest('Invalid credentials');
      }

      // Verify password using Strapi's built-in method
      const isValidPassword = await strapi.plugins['users-permissions'].services.user.validatePassword(password, user.password);
      
      if (!isValidPassword) {
        return ctx.badRequest('Invalid credentials');
      }

      // Check if user is verified
      if (!user.isVerified) {
        return ctx.badRequest('Please verify your email first using OTP');
      }

      // Check if user is suspended
      if (user.isSuspended) {
        return ctx.badRequest(`Your account is suspended. Reason: ${user.suspendReason || 'No reason provided'}`);
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user.id,
          email: user.email,
          role: user.role.type
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      // Remove sensitive data
      const { password: userPassword, otp, ...userWithoutSensitive } = user;

      ctx.send({
        message: 'Login successful',
        jwt: token,
        user: userWithoutSensitive
      });

    } catch (error) {
      console.error('Login error:', error);
      ctx.badRequest('Login failed', { error: error.message });
    }
  },

  // Verify OTP
  async verifyOtp(ctx) {
    try {
      const { email, otp } = ctx.request.body;

      if (!email || !otp) {
        return ctx.badRequest('Email and OTP are required');
      }

      // Find user
      const user = await strapi.query('plugin::users-permissions.user').findOne({
        where: { email }
      });

      if (!user) {
        return ctx.badRequest('User not found');
      }

      if (user.otp != otp) {
        return ctx.badRequest('Invalid OTP');
      }

      // Mark user as verified
      await strapi.entityService.update('plugin::users-permissions.user', user.id, {
        data: {
          isVerified: true,
          confirmed: true,
          otp: null
        }
      });

      // Send welcome email after verification
      try {
        await strapi.service('api::email.email').sendWelcomeEmail(email, user.username);
      } catch (emailError) {
        console.error('Welcome email error:', emailError);
        // Continue anyway - verification successful
      }

      ctx.send({
        message: 'Email verified successfully! You can now login.'
      });

    } catch (error) {
      console.error('OTP verification error:', error);
      ctx.badRequest('OTP verification failed', { error: error.message });
    }
  },

  // Google OAuth Login
  async googleLogin(ctx) {
    try {
      const { token } = ctx.request.body;

      if (!token) {
        return ctx.badRequest('Google token is required');
      }

      // Verify Google token
      const response = await fetch(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${token}`);
      const googleUser = await response.json();

      if (!googleUser.email) {
        return ctx.badRequest('Invalid Google token');
      }

      // Check if user exists
      let user = await strapi.query('plugin::users-permissions.user').findOne({
        where: { email: googleUser.email },
        populate: ['role']
      });

      // Create user if doesn't exist
      if (!user) {
        const authenticatedRole = await strapi.query('plugin::users-permissions.role').findOne({
          where: { type: 'authenticated' }
        });

        user = await strapi.plugins['users-permissions'].services.user.add({
          email: googleUser.email,
          username: googleUser.email.split('@')[0] + '_google',
          password: Math.random().toString(36), // Random password
          role: authenticatedRole.id,
          confirmed: true,
          blocked: false
        });

        // Set custom fields
        await strapi.entityService.update('plugin::users-permissions.user', user.id, {
          data: {
            isVerified: true,
            isSuspended: false,
            provider: 'google'
          }
        });

        // Send welcome email
        try {
          await strapi.service('api::email.email').sendWelcomeEmail(user.email, user.username);
        } catch (emailError) {
          console.error('Welcome email error:', emailError);
        }
      }

      // Check if user is suspended
      if (user.isSuspended) {
        return ctx.badRequest(`Your account is suspended. Reason: ${user.suspendReason || 'No reason provided'}`);
      }

      // Generate JWT token
      const jwtToken = jwt.sign(
        { 
          id: user.id,
          email: user.email,
          role: user.role ? user.role.type : 'authenticated'
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      // Remove sensitive data
      const { password: userPassword, otp, ...userWithoutSensitive } = user;

      ctx.send({
        message: 'Google login successful',
        jwt: jwtToken,
        user: {
          ...userWithoutSensitive,
          provider: 'google'
        }
      });

    } catch (error) {
      console.error('Google login error:', error);
      ctx.badRequest('Google login failed', { error: error.message });
    }
  }

};