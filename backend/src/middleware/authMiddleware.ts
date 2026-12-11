import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { memoryStore } from '../store/memoryStore';
import { isApprovedStaff } from '../utils/privacy';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    organization: string;
    approvalStatus?: string;
    status?: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'returnhome_jwt_secret_key_2026_investigation_secure_token';

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Access is restricted to approved ReturnHome users.'
    });
  }

  const token = authHeader.split(' ')[1]?.trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token missing.'
    });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const storedUser = memoryStore.users.find(
      (u) =>
        (decoded.id && u.id === decoded.id) ||
        (decoded.email && u.email?.toLowerCase() === String(decoded.email).toLowerCase())
    );

    if (storedUser) {
      if (storedUser.approvalStatus === 'Pending' || storedUser.approvalStatus === 'Revoked' || storedUser.status !== 'Active') {
        return res.status(403).json({
          success: false,
          message: 'Account requires administrator approval before accessing ReturnHome records.'
        });
      }
      req.user = {
        id: storedUser.id,
        name: storedUser.name,
        email: storedUser.email,
        role: storedUser.role,
        organization: storedUser.organization,
        approvalStatus: storedUser.approvalStatus,
        status: storedUser.status
      };
    } else {
      req.user = decoded;
    }

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};

export const requireApprovedPersonnel = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }
  if (!isApprovedStaff(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access restricted to administrator-approved investigators, analysts, and admins.'
    });
  }
  return next();
};

export const restrictTo = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role) || req.user.approvalStatus === 'Pending' || req.user.approvalStatus === 'Revoked') {
      return res.status(403).json({
        success: false,
        message: `Role ${req.user?.role || 'Guest'} is not authorized or not yet approved to perform this action.`
      });
    }
    return next();
  };
};
