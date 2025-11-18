import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './Order';
import { MenuItem } from './MenuItem';
@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn() id!: number;
  @ManyToOne(() => Order, o => o.items) order!: Order;
  @ManyToOne(() => MenuItem) menuItem!: MenuItem;
  @Column() quantity!: number;
  @Column('decimal',{ precision: 10, scale: 2 }) unitPrice!: number;
  @Column('decimal',{ precision: 10, scale: 2 }) totalPrice!: number;
}
