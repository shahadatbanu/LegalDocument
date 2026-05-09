import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export interface AuthenticatedRequest extends NextRequest {
  user?: any;
}

export async function protect(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return { error: 'Not authorized to access this route', status: 401 };
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    await dbConnect();
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return { error: 'User not found', status: 401 };
    }

    if (!user.isActive || user.isBlocked) {
      return { error: 'Account suspended', status: 403 };
    }

    return { user, error: null };
  } catch (error) {
    return { error: 'Token is not valid', status: 401 };
  }
}

export function authorize(...roles: string[]) {
  return (user: any) => {
    if (!roles.includes(user.role)) {
      return { error: `Role '${user.role}' is not authorized`, status: 403 };
    }
    return { error: null };
  };
}

export function checkSubscription(requiredPlan: string) {
  return (user: any) => {
    const planOrder: Record<string, number> = { free: 0, basic: 1, pro: 2, enterprise: 3 };
    const userPlan = user.subscription?.plan || 'free';
    const userPlanLevel = planOrder[userPlan] ?? 0;
    const requiredLevel = planOrder[requiredPlan] ?? 0;

    if (user.subscription?.status !== 'active' && userPlan !== 'free') {
      return { error: 'Your subscription is inactive', status: 403, code: 'SUBSCRIPTION_INACTIVE' };
    }

    if (userPlanLevel < requiredLevel) {
      return {
        error: `This feature requires ${requiredPlan} plan or higher`,
        status: 403,
        code: 'UPGRADE_REQUIRED',
        requiredPlan
      };
    }

    return { error: null };
  };
}
