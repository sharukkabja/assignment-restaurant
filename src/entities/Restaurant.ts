import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { MenuItem } from './MenuItem';
@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn() id!: number;
  @Column() name!: string;
  @Column({ nullable: true }) address?: string;
  @ManyToOne(() => User, u => u.restaurants) owner!: User;
  @OneToMany(() => MenuItem, m => m.restaurant) menuItems?: MenuItem[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
