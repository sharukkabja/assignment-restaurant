import { Router } from 'express';
import { AppDataSource } from '../typeorm-helper';
import { Order } from '../entities/Order';
import { OrderItem } from '../entities/OrderItem';
import { MenuItem } from '../entities/MenuItem';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { AppError } from '../utils/error';
import { ioInstance } from '../socket';
const router = Router();
router.post('/', authMiddleware, requireRole("Customer"), async (req: AuthRequest, res, next)=>{
  try{
    const ds = await AppDataSource();
    const menuRepo = ds.getRepository(MenuItem);
    const orderRepo = ds.getRepository(Order);
    const orderItemRepo = ds.getRepository(OrderItem);
    const items = req.body.items as Array<{ menuItemId:number, quantity:number }>;
    if (!items || !items.length) return res.status(400).json({ success:false, message:'items required' });
    // calculate price
    let total=0;
    const orderItems: OrderItem[] = [];
    for(const it of items){
     const menu = await menuRepo.findOne({
          where: { id: it.menuItemId },
          relations: ["restaurant"]
        });

      if (!menu) throw new AppError("menu item not found", 400);
      
        const oi = orderItemRepo.create({
          menuItem: menu as any,
          quantity: it.quantity,
          unitPrice: menu.price,
          totalPrice: Number((menu.price * it.quantity).toFixed(2)),
        });

        orderItems.push(oi);
        total += Number(oi.totalPrice);
    }
    const order = orderRepo.create({ customer: { id: req.user.userId } as any, restaurant: orderItems[0].menuItem.restaurant as any, totalAmount: total, items: orderItems, deliveryAddress: req.body.deliveryAddress });
    const saved = await orderRepo.save(order);
    // simulate payment asynchronously (but here just set success after short timeout)
    setTimeout(async ()=>{
      try{
        saved.paymentStatus = Math.random() > 0.2 ? 'SUCCESS' : 'FAILED';
        await orderRepo.save(saved);
        // emit socket update
        const io = ioInstance();
        io.to(`order_${saved.id}`).emit('order:update', { orderId: saved.id, status: saved.status, paymentStatus: saved.paymentStatus });
      }catch(e){ console.error(e); }
    }, 1500);
    res.json({ success:true, data: saved });
  }catch(err){ next(err); }
});
router.post('/status', authMiddleware, requireRole("Customer"), async (req: AuthRequest, res, next)=>{
  try{
    const ds = await AppDataSource();
    const orderRepo = ds.getRepository(Order);
    const ord = await orderRepo.findOneBy({ id: Number(req.body.id) });
    if (!ord) return res.status(404).json({ success:false, message:'order not found' });
    ord.status = req.body.status || ord.status;
    const saved = await orderRepo.save(ord);
    const io = ioInstance();
    io.to(`order_${saved.id}`).emit('order:update', { orderId: saved.id, status: saved.status });
    res.json({ success:true, data: saved });
  }catch(err){ next(err); }
});
router.get('/:id', authMiddleware, async (req: AuthRequest, res, next)=>{
  try{
    const ds = await AppDataSource();
    const orderRepo = ds.getRepository(Order);
    const ord = await orderRepo.findOne({ where: { id: Number(req.params.id) }, relations: ['items','items.menuItem'] });
    if (!ord) return res.status(404).json({ success:false, message:'order not found' });
    res.json({ success:true, data: ord });
  }catch(err){ next(err); }
});
export default router;
