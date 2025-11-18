import { Router } from 'express';
import multer from 'multer';
import { AppDataSource } from '../typeorm-helper';
import { Restaurant } from '../entities/Restaurant';
import { MenuItem } from '../entities/MenuItem';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { AppError } from '../utils/error';
import { upload } from "../middleware/upload";
import { uploadToS3 } from "../s3/s3client";
import { setJSON, getJSON } from '../utils/redis';
const router = Router();


router.post(
  "/",
  authMiddleware,
  requireRole("RestaurantOwner"),
  async (req: AuthRequest, res, next) => {
    try {
    const { name, address } = req.body;

    if (!name || !address) throw new AppError("Name & Address required", 400);

      const repo = (await AppDataSource()).getRepository(Restaurant);

      const r = repo.create({
        name: req.body.name,
        address: req.body.address,
        owner: { id: req.user.userId } as any
      });

      const saved = await repo.save(r);

      res.json({ success: true, data: saved });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/update",
  authMiddleware,
  requireRole("RestaurantOwner"),
  async (req: AuthRequest, res, next) => {
    try {
      const repo = (await AppDataSource()).getRepository(Restaurant);

      const restaurant = await repo.findOne({
        where: { id: Number(req.body.id) },
        relations: ["owner"],
      });

      if (!restaurant)
        return res.status(404).json({ message: "Restaurant not found" });

      if (req.user.role !== "Admin" && restaurant.owner.id !== req.user.userId) {
        return res.status(403).json({ message: "Not your restaurant" });
      }

      restaurant.name = req.body.name ?? restaurant.name;
      restaurant.address = req.body.address ?? restaurant.address;

      const updated = await repo.save(restaurant);

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/delete",
  authMiddleware,
  requireRole("RestaurantOwner"),
  async (req: AuthRequest, res, next) => {
    try {
      const repo = (await AppDataSource()).getRepository(Restaurant);

      const restaurant = await repo.findOne({
        where: { id: Number(req.body.id) },
        relations: ["owner"],
      });

      if (!restaurant)
        return res.status(404).json({ message: "Restaurant not found" });

      if (req.user.role !== "Admin" && restaurant.owner.id !== req.user.userId) {
        return res.status(403).json({ message: "Not your restaurant" });
      }

      await repo.remove(restaurant);

      res.json({ success: true, message: "Restaurant deleted" });
    } catch (err) {
      next(err);
    }
  }
);


router.post('/addMenu', authMiddleware, upload.single('image'), async (req: AuthRequest, res, next)=>{
  try{
    const menuRepo = (await AppDataSource()).getRepository(MenuItem);
    const restRepo = (await AppDataSource()).getRepository(Restaurant);
    const restaurant = await restRepo.findOne({
        where: { id: Number(req.body.restaurantId) },
        relations: ["owner"],
      });

      if (!restaurant)
        return res.status(404).json({ message: "Restaurant not found" });
    
    if (
        req.user.role !== "Admin" &&
        restaurant.owner.id !== req.user.userId
      ) {
        return res.status(403).json({ message: "Not your restaurant" });
    }

      let imageUrl = null;
      if (req.file) {
        imageUrl = await uploadToS3(req.file);
      }

    const item = menuRepo.create({ 
            name: req.body.name,
            price: Number(req.body.price), 
            description: req.body.description, 
            restaurant: req.body.restaurantId, 
            imageUrl: req.file?.path 
      });
    const saved = await menuRepo.save(item);

    // invalidate cache
    // await setJSON(`menu:restaurant:${req.body.restaurantId}`, null, 1);

    res.json({ success: true, data: saved });
  }catch(err){ next(err); }
});

router.post(
  "/updateMenu",
  authMiddleware,
  requireRole("RestaurantOwner"),
  upload.single("image"),
  async (req: AuthRequest, res, next) => {
    try {
      const menuRepo = (await AppDataSource()).getRepository(MenuItem);

      const item = await menuRepo.findOne({
        where: { id: Number(req.body.id) },
        relations: ["restaurant", "restaurant.owner"],
      });

      if (!item)
        return res.status(404).json({ message: "Menu item not found" });

      if (
        req.user.role !== "Admin" &&
        item.restaurant.owner.id !== req.user.userId
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }

      if (req.body.name) item.name = req.body.name;
      if (req.body.price) item.price = req.body.price;
      if (req.body.description) item.description = req.body.description;

      if (req.file) {
        item.imageUrl = await uploadToS3(req.file);
      }

      const updated = await menuRepo.save(item);

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/deleteMenu",
  authMiddleware,
  requireRole("RestaurantOwner"),
  async (req: AuthRequest, res, next) => {
    try {
      const menuRepo = (await AppDataSource()).getRepository(MenuItem);

      const item = await menuRepo.findOne({
        where: { id: Number(req.body.id) },
        relations: ["restaurant", "restaurant.owner"],
      });

      if (!item)
        return res.status(404).json({ message: "Menu item not found" });

      if (
        req.user.role !== "Admin" &&
        item.restaurant.owner.id !== req.user.userId
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }

      await menuRepo.remove(item);

      res.json({ success: true, message: "Menu item deleted" });
    } catch (err) {
      next(err);
    }
  }
);


export default router;
