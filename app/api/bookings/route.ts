import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/middleware/auth';
import dbConnect from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import Lawyer from '@/lib/models/Lawyer';

export async function GET(req: NextRequest) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const bookings = await Booking.find({
      $or: [
        { client: authResult.user._id },
        { lawyer: authResult.user._id }
      ]
    })
      .populate('client', 'firstName lastName email')
      .populate('lawyer', 'firstName lastName email')
      .sort({ scheduledAt: -1 });

    return NextResponse.json({
      success: true,
      bookings
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const { lawyerId, scheduledAt, duration, type, subject, mode } = await req.json();

    if (!lawyerId || !scheduledAt || !subject) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const booking = await Booking.create({
      client: authResult.user._id,
      lawyer: lawyerId,
      scheduledAt,
      duration: duration || 60,
      type: type || 'consultation',
      subject,
      mode: mode || 'video'
    });

    await booking.populate('lawyer', 'firstName lastName email');

    return NextResponse.json({
      success: true,
      booking
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create booking' },
      { status: 500 }
    );
  }
}
