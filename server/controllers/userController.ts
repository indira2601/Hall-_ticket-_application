
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserService } from '../services/userService';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const user = await UserService.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  }

  static async updateProfile(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const updatedUser = await UserService.updateUser(req.user.id, req.body);
      res.json(updatedUser);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async uploadFile(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  }
}
