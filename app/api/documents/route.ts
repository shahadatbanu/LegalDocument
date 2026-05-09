import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/middleware/auth';
import dbConnect from '@/lib/mongodb';
import Document from '@/lib/models/Document';
import { tokenService } from '@/lib/services/tokenService';

export async function GET(req: NextRequest) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const documents = await Document.find({ owner: authResult.user._id })
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      documents
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch documents' },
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
    const { title, description, content, category, template } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: 'Title and content are required' },
        { status: 400 }
      );
    }

    const document = await Document.create({
      title,
      description,
      content,
      category,
      template: template || null,
      owner: authResult.user._id,
      status: 'draft'
    });

    return NextResponse.json({
      success: true,
      document
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create document' },
      { status: 500 }
    );
  }
}
