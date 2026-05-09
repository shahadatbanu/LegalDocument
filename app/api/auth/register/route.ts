import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { emailService } from '@/lib/services/emailService';
import { tokenService } from '@/lib/services/tokenService';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { firstName, lastName, email, password, role } = await req.json();

    // Validate input
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 }
      );
    }

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: role || 'client'
    });

    // Generate verification token
    const { token, hashedToken } = tokenService.generateVerificationToken();
    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpire = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, token);
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
    }

    // Generate JWT token
    const jwtToken = tokenService.generateToken(user._id.toString());

    return NextResponse.json({
      success: true,
      token: jwtToken,
      user: user.toJSON()
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}
