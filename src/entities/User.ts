import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Restaurant } from './Restaurant';
import { Order } from './Order';

export type Role = 'Admin' | 'RestaurantOwner' | 'Customer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id!: number;
  @Column() name!: string;
  @Column({ unique: true }) email!: string;
  @Column() password!: string;
  @Column({ default: 'Customer' }) role!: string;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
  @OneToMany(() => Restaurant, r => r.owner) restaurants?: Restaurant[];
  @OneToMany(() => Order, o => o.customer) orders?: Order[];
}
