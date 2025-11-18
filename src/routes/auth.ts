import { Router } from 'express';
import { AppDataSource } from '../typeorm-helper';
import { User, Role } from '../entities/User';
import { hashPassword, comparePassword } from '../utils/hash';
import { signJWT } from '../utils/jwt';
import { AppError } from '../utils/error';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const repo = (await AppDataSource()).getRepository(User);
    const { name, email, password, role } = req.body;

    if (!email || !password) throw new AppError("Email & password required", 400);

    const user = repo.create({
      name,
      email,
      password: await hashPassword(password),
      role: role || 'Customer'
    });

    await repo.save(user);

    const token = signJWT({ userId: user.id, role: user.role });

    res.json({ success: true, data: { token, user: user } });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const repo = (await AppDataSource()).getRepository(User);
    const { email, password } = req.body;

    const user = await repo.findOneBy({ email });
    if (!user) throw new AppError("Invalid credentials", 401);

    const match = await comparePassword(password, user.password);
    if (!match) throw new AppError("Invalid credentials", 401);

    const token = signJWT({ userId: user.id, role: user.role });

    res.json({ success: true, data: { token, user: user } });
  } catch (err) { next(err); }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const repo = (await AppDataSource()).getRepository(User);
    const user = await repo.findOneBy({ id: req.user.userId });

    if (!user) throw new AppError("User not found", 404);

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

export default router;
