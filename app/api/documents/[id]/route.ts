import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/middleware/auth';
import dbConnect from '@/lib/mongodb';
import Document from '@/lib/models/Document';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const document = await Document.findById(params.id)
      .populate('owner', 'firstName lastName email')
      .populate('template');

    if (!document) {
      return NextResponse.json(
        { success: false, message: 'Document not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      document
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch document' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const document = await Document.findById(params.id);

    if (!document) {
      return NextResponse.json(
        { success: false, message: 'Document not found' },
        { status: 404 }
      );
    }

    if (document.owner.toString() !== authResult.user._id.toString()) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    Object.assign(document, updates);
    await document.save();

    return NextResponse.json({
      success: true,
      document
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update document' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await protect(req);
    if (authResult.error) {
      return NextResponse.json({ success: false, message: authResult.error }, { status: authResult.status });
    }

    await dbConnect();
    const document = await Document.findById(params.id);

    if (!document) {
      return NextResponse.json(
        { success: false, message: 'Document not found' },
        { status: 404 }
      );
    }

    if (document.owner.toString() !== authResult.user._id.toString()) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    await Document.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Document deleted'
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete document' },
      { status: 500 }
    );
  }
}
