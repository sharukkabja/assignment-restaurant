import { DataSource } from 'typeorm';
import { User } from './entities/User';
import { Restaurant } from './entities/Restaurant';
import { MenuItem } from './entities/MenuItem';
import { Order } from './entities/Order';
import { OrderItem } from './entities/OrderItem';
import { hashPassword } from './utils/hash';
let dataSource: DataSource | null = null;

async function seedAdmin(ds:any) {
  const userRepo = ds.getRepository(User);

  const adminExists = await userRepo.findOne({ where: { role: 'Admin' } });

  if (adminExists) {
    console.log("Admin user already exists");
    return;
  }

  const admin = userRepo.create({
    name: "Admin",
    email: "admin@system.com",
    password: await hashPassword("admin123"),
    role: "Admin"
  });

  await userRepo.save(admin);

}

export async function AppDataSource() {
  if (dataSource && dataSource.isInitialized) return dataSource;
  dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'restuarant',
    entities: [User, Restaurant, MenuItem, Order, OrderItem],
    synchronize: true,
    logging: false,
  });
  await dataSource.initialize();
  await seedAdmin(dataSource); 
  return dataSource;
}
