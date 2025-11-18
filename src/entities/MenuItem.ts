import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Restaurant } from './Restaurant';
@Entity()
export class MenuItem {
  @PrimaryGeneratedColumn() id!: number;
  @Column() name!: string;
  @Column('decimal',{ precision: 10, scale: 2 }) price!: number;
  @Column({ nullable: true }) description?: string;
  @Column({ nullable: true }) imageUrl?: string;
  @ManyToOne(() => Restaurant, r => r.menuItems) restaurant!: Restaurant;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
