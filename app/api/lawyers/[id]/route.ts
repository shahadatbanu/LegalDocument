import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Lawyer from '@/lib/models/Lawyer';
import Review from '@/lib/models/Review';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const lawyer = await Lawyer.findById(params.id)
      .populate('user', 'firstName lastName email phone avatar');

    if (!lawyer) {
      return NextResponse.json(
        { success: false, message: 'Lawyer not found' },
        { status: 404 }
      );
    }

    const reviews = await Review.find({ lawyer: params.id })
      .populate('reviewer', 'firstName lastName avatar')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      lawyer,
      reviews
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch lawyer' },
      { status: 500 }
    );
  }
}
