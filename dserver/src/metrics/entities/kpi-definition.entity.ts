import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import { MetricCategory } from './metric-category.entity';

@Entity('kpi_definitions')
export class KpiDefinition {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'category_id' })
  categoryId!: string;

  @ManyToOne(() => MetricCategory)
  @JoinColumn({ name: 'category_id' })
  category!: MetricCategory;

  @Column({ length: 150 })
  name!: string;

  @Column({ nullable: true })
  description!: string;

  @Column({ nullable: true })
  formula!: string;

  @Column({ length: 30, nullable: true })
  unit!: string;

  @Column({ name: 'target_value', type: 'numeric', precision: 12, scale: 2, nullable: true })
  targetValue!: number;

  @Column({ length: 150, nullable: true })
  owner!: string;

  @Column({ name: 'data_source', length: 150, nullable: true })
  dataSource!: string;

  @Column({ name: 'update_frequency', length: 20, nullable: true })
  updateFrequency!: string;

  @Column({ name: 'governance_ref', length: 255, nullable: true })
  governanceRef!: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}