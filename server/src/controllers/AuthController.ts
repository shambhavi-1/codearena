import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin';
import { successResponse, errorResponse } from '../utils/response';

export const register = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const existing = await Admin.findOne({ username });
    if (existing) return errorResponse(res, 'Username already exists');

    const admin = new Admin({ username, password });
    await admin.save();
    return successResponse(res, null, 'Admin registered successfully');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const admin: any = await Admin.findOne({ username });
    if (!admin || !(await admin.comparePassword(password))) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '4h' }
    );

    return successResponse(res, { 
      username: admin.username,
      token 
    }, 'Login successful');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};
