import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { emailService } from '@/lib/services/emailService';
import { tokenService } from '@/lib/services/tokenService';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Return generic message for security
      return NextResponse.json({
        success: true,
        message: 'If an account exists, a reset email has been sent'
      });
    }

    const { token, hashedToken } = tokenService.generateResetToken();
    user.passwordResetToken = hashedToken;
    user.passwordResetExpire = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    try {
      await emailService.sendPasswordReset(email, token);
    } catch (emailError) {
      console.error('Error sending reset email:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'If an account exists, a reset email has been sent'
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to send reset email' },
      { status: 500 }
    );
  }
}
