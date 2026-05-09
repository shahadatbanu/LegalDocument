import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Lawyer from '@/lib/models/Lawyer';
import User from '@/lib/models/User';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const searchParams = req.nextUrl.searchParams;
    const specialization = searchParams.get('specialization');
    const state = searchParams.get('state');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    let query: any = {};
    if (specialization) query.specializations = specialization;
    if (state) query.barState = state;

    const lawyers = await Lawyer.find(query)
      .populate('user', 'firstName lastName email avatar')
      .limit(limit)
      .skip(skip)
      .sort({ rating: -1 });

    const total = await Lawyer.countDocuments(query);

    return NextResponse.json({
      success: true,
      lawyers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch lawyers' },
      { status: 500 }
    );
  }
}
