import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { Restaurant } from './Restaurant';
import { OrderItem } from './OrderItem';
@Entity()
export class Order {
  @PrimaryGeneratedColumn() id!: number;
  @ManyToOne(() => User, u => u.orders) customer!: User;
  @ManyToOne(() => Restaurant) restaurant!: Restaurant;
  @Column('decimal',{ precision: 10, scale: 2 }) totalAmount!: number;
  @Column({ default: 'PENDING' }) status!: string;
  @Column({ default: 'PENDING' }) paymentStatus!: string;
  @Column({ nullable: true }) deliveryAddress?: string;
  @OneToMany(() => OrderItem, oi => oi.order, { cascade: true }) items?: OrderItem[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
