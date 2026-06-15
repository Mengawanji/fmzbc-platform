import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 50, unique: true })
  name!: string;

  @Column({ type: 'jsonb', default: {} })
  permissions!: Record<string, boolean>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}