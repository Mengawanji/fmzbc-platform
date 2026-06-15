import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn, Index,
} from 'typeorm';
import { MetricCategory } from './metric-category.entity';
import { KpiDefinition } from './kpi-definition.entity';
import { User } from 'src/users/entities/user.entity';

@Entity('metric_snapshots')
export class MetricSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'category_id' })
  categoryId!: string;

  @ManyToOne(() => MetricCategory)
  @JoinColumn({ name: 'category_id' })
  category!: MetricCategory;

  @Column({ name: 'kpi_id', nullable: true })
  kpiId!: string;

  @ManyToOne(() => KpiDefinition, { nullable: true })
  @JoinColumn({ name: 'kpi_id' })
  kpi!: KpiDefinition;

  @Column({ type: 'numeric', precision: 15, scale: 4 })
  value!: number;

  @Column({ type: 'numeric', precision: 15, scale: 4, nullable: true })
  target!: number;

  @Index()
  @Column({ length: 20 })
  period!: string;

  @Column({ name: 'period_type', length: 10 })
  periodType!: string;

  @Column({ nullable: true })
  notes!: string;

  @Column({ name: 'recorded_by', nullable: true })
  recordedById!: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'recorded_by' })
  recordedBy!: User;

  @CreateDateColumn({ name: 'recorded_at' })
  recordedAt!: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}