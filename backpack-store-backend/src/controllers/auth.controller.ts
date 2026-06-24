import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

const JWT_SECRET = process.env.JWT_SECRET || 'backpack_store_super_secret_jwt_key_2026';

/**
 * Helper to generate JWT Token
 */
function generateToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Helper to generate a 6-digit numeric OTP
 */
function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function register(req: AuthenticatedRequest, res: Response) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  try {
    // Check if email already registered
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and their shopping cart inside a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: 'user', // Default role
        },
      });

      const cart = await tx.cart.create({
        data: {
          userId: user.id,
        },
      });

      return { user, cart };
    });

    const token = generateToken(result.user);

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'An error occurred during registration.' });
  }
}

export async function login(req: AuthenticatedRequest, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    if (!user.passwordHash) {
      return res.status(400).json({ error: 'This account uses Google Sign-In. Please sign in with Google.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'An error occurred during login.' });
  }
}

export async function requestOtp(req: AuthenticatedRequest, res: Response) {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const otp = generateOtp();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otp,
        otpExpiresAt: expires,
      },
    });

    // Output directly to console so the developer/user can inspect it
    console.log(`\n==========================================`);
    console.log(`✉️  OTP CODE SENT TO: ${email}`);
    console.log(`🔑 CODE: ${otp} (Expires in 5 minutes)`);
    console.log(`==========================================\n`);

    return res.status(200).json({
      message: 'OTP sent successfully (Simulated). Check your backend console for the OTP code.',
      email,
    });
  } catch (error: any) {
    console.error('Request OTP error:', error);
    return res.status(500).json({ error: 'An error occurred requesting the OTP.' });
  }
}

export async function verifyOtp(req: AuthenticatedRequest, res: Response) {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ error: 'Email and OTP code are required.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.otpCode || !user.otpExpiresAt) {
      return res.status(400).json({ error: 'No active OTP request found for this user.' });
    }

    // Check expiration
    if (new Date() > user.otpExpiresAt) {
      return res.status(400).json({ error: 'OTP has expired.' });
    }

    // Check match
    if (user.otpCode !== code) {
      return res.status(400).json({ error: 'Incorrect OTP code.' });
    }

    // Clear OTP and generate session token
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    const token = generateToken(updatedUser);

    return res.status(200).json({
      message: 'OTP verified successfully.',
      token,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
      },
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({ error: 'An error occurred during OTP verification.' });
  }
}

export async function requestForgotOtp(req: AuthenticatedRequest, res: Response) {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'No user registered with this email address.' });
    }

    const otp = generateOtp();
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes validity for forgot pass

    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otp,
        otpExpiresAt: expires,
      },
    });

    console.log(`\n==========================================`);
    console.log(`✉️  PASSWORD RESET OTP SENT TO: ${email}`);
    console.log(`🔑 CODE: ${otp} (Expires in 10 minutes)`);
    console.log(`==========================================\n`);

    return res.status(200).json({
      message: 'Forgot password request processed. Check your backend console for the verification code.',
      email,
    });
  } catch (error: any) {
    console.error('Request forgot OTP error:', error);
    return res.status(500).json({ error: 'An error occurred requesting the reset OTP.' });
  }
}

export async function resetPassword(req: AuthenticatedRequest, res: Response) {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ error: 'Email and new password are required.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Hash the new password
    const newHash = await bcrypt.hash(newPassword, 10);

    // Reset password, clear any OTP traces
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    return res.status(200).json({
      message: 'Password has been successfully updated.',
    });
  } catch (error: any) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'An error occurred during password reset.' });
  }
}

export async function getProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        dob: true,
        orderUpdates: true,
        promotions: true,
        restocks: true,
        newsletter: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.status(200).json({ user });
  } catch (error: any) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ 
      error: 'An error occurred fetching the profile.',
      details: error.message || error
    });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { name, phone, dob } = req.body;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name,
        phone,
        dob,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        dob: true,
        orderUpdates: true,
        promotions: true,
        restocks: true,
        newsletter: true,
      }
    });

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: updatedUser
    });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return res.status(500).json({ error: 'An error occurred updating the profile.' });
  }
}

export async function updateNotifications(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { orderUpdates, promotions, restocks, newsletter } = req.body;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        orderUpdates: orderUpdates !== undefined ? Boolean(orderUpdates) : undefined,
        promotions: promotions !== undefined ? Boolean(promotions) : undefined,
        restocks: restocks !== undefined ? Boolean(restocks) : undefined,
        newsletter: newsletter !== undefined ? Boolean(newsletter) : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        dob: true,
        orderUpdates: true,
        promotions: true,
        restocks: true,
        newsletter: true,
      }
    });

    return res.status(200).json({
      message: 'Notification settings updated successfully.',
      user: updatedUser
    });
  } catch (error: any) {
    console.error('Notification settings update error:', error);
    return res.status(500).json({ error: 'An error occurred updating notification settings.' });
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required.' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (!user.passwordHash) {
      return res.status(400).json({ error: 'This account does not have a local password set.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect current password.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash: newHash
      }
    });

    return res.status(200).json({
      message: 'Password changed successfully.'
    });
  } catch (error: any) {
    console.error('Change password error:', error);
    return res.status(500).json({ error: 'An error occurred while changing the password.' });
  }
}

export async function googleLogin(req: Request, res: Response) {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: 'Google ID token is required.' });
  }

  try {
    // 1. Verify token by calling Google's secure token info HTTP endpoint
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
    if (!response.ok) {
      const errText = await response.text();
      console.error('Google token verification failed:', errText);
      return res.status(400).json({ error: 'Invalid Google ID token.' });
    }

    const payload: any = await response.json();
    
    // Check fields in the payload
    const { sub: googleId, email, name } = payload;

    if (!email) {
      return res.status(400).json({ error: 'Email address not provided by Google account.' });
    }

    // 2. Search for existing user by googleId or email
    let user = await prisma.user.findUnique({
      where: { googleId }
    });

    if (!user) {
      // Check if user exists by email
      user = await prisma.user.findUnique({
        where: { email }
      });

      if (user) {
        // Link the Google account to this user
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId }
        });
      } else {
        // Create new user (and shopping cart in transaction)
        const result = await prisma.$transaction(async (tx) => {
          const newUser = await tx.user.create({
            data: {
              email,
              name: name || email.split('@')[0],
              googleId,
              role: 'user', // Default role
            }
          });

          await tx.cart.create({
            data: {
              userId: newUser.id
            }
          });

          return newUser;
        });
        user = result;
      }
    }

    // 3. Generate standard custom session JWT token
    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful via Google.',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error: any) {
    console.error('Google login error:', error);
    return res.status(500).json({ error: 'An error occurred during Google sign-in.' });
  }
}

