import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { memoryStore } from '../store/memoryStore';
import { AuthRequest } from '../middleware/authMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'returnhome_jwt_secret_key_2026_investigation_secure_token';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role, organization, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existingUser = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const requestedRole = role || 'Investigator';
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      role: requestedRole,
      organization: organization || 'ReturnHome Investigation Unit',
      phone: phone || '',
      status: 'Pending Approval',
      approvalStatus: 'Pending',
      createdAt: new Date().toISOString()
    };

    memoryStore.users.push(newUser);

    // Audit log
    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: newUser.id,
      userName: newUser.name,
      userRole: newUser.role,
      action: 'USER_REGISTER',
      resource: 'Users',
      resourceId: newUser.id,
      ipAddress: req.ip || '127.0.0.1',
      details: `New user account registered for ${newUser.name} (${newUser.role}) — Pending Admin Approval.`,
      timestamp: new Date().toISOString()
    });

    const token = jwt.sign(
      {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        organization: newUser.organization,
        approvalStatus: newUser.approvalStatus
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      token,
      user: newUser,
      message: 'Account registered and queued for administrator approval before accessing sensitive case records.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    let user = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Unrecognized accounts start as Viewer / Pending Approval — never auto-granted Admin
      user = {
        id: `usr-${Date.now()}`,
        name: email.split('@')[0].toUpperCase(),
        email: email.toLowerCase(),
        role: 'Viewer',
        organization: 'External / Pending Verification',
        status: 'Pending Approval',
        approvalStatus: 'Pending',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        approvalStatus: user.approvalStatus || 'Pending'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Audit log
    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      resource: 'Auth',
      ipAddress: req.ip || '127.0.0.1',
      details: `User ${user.name} logged in (approval: ${user.approvalStatus || 'Pending'}).`,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      token,
      user,
      message: 'Login successful.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  return res.json({
    success: true,
    user: req.user
  });
};

export const logout = async (req: AuthRequest, res: Response) => {
  return res.json({
    success: true,
    message: 'Logged out successfully.'
  });
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  const sanitized = memoryStore.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    organization: u.organization,
    status: u.status,
    approvalStatus: u.approvalStatus || 'Pending',
    createdAt: u.createdAt
  }));
  return res.json({ success: true, total: sanitized.length, users: sanitized });
};

export const updateUserApproval = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { approvalStatus, role } = req.body;
  if (!['Approved', 'Pending', 'Revoked'].includes(approvalStatus)) {
    return res.status(400).json({
      success: false,
      message: 'approvalStatus must be Approved, Pending, or Revoked.'
    });
  }

  const target = memoryStore.users.find((u) => u.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  target.approvalStatus = approvalStatus;
  target.status = approvalStatus === 'Approved' ? 'Active' : approvalStatus === 'Revoked' ? 'Inactive' : 'Pending Approval';
  if (role && ['Admin', 'Investigator', 'Analyst', 'Viewer'].includes(role)) {
    target.role = role;
  }

  memoryStore.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: req.user?.id || 'usr-admin-1',
    userName: req.user?.name || 'Admin',
    userRole: req.user?.role || 'Admin',
    action: 'USER_APPROVAL_UPDATE',
    resource: 'Users',
    resourceId: target.id,
    ipAddress: req.ip || '127.0.0.1',
    details: `Set ${target.email} approvalStatus=${approvalStatus}${role ? ` role=${role}` : ''}.`,
    timestamp: new Date().toISOString()
  });

  return res.json({
    success: true,
    user: target,
    message: `User ${target.name} updated (${approvalStatus}).`
  });
};
