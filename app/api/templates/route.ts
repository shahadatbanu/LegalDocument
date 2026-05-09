import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Template from '@/lib/models/Template';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const searchParams = req.nextUrl.searchParams;
    const category = searchParams.get('category');
    const plan = searchParams.get('plan') || 'free';

    let query: any = { isActive: true };
    if (category) query.category = category;
    query.requiredPlan = { $in: ['free', plan] };

    const templates = await Template.find(query)
      .sort({ isFeatured: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      templates
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}
