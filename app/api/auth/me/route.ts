import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/middleware/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function GET(req: NextRequest) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const user = await User.findById(authResult.user._id);

    return NextResponse.json({
      success: true,
      user: user?.toJSON()
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const updates = await req.json();

    // Prevent password update via this endpoint
    delete updates.password;
    delete updates.email;

    const user = await User.findByIdAndUpdate(authResult.user._id, updates, { new: true });

    return NextResponse.json({
      success: true,
      user: user?.toJSON()
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update user' },
      { status: 500 }
    );
  }
}
