import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/ audit-log.entity'; 

interface LogPayload {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repo: Repository<AuditLog>,
  ) {}

  async log(payload: LogPayload): Promise<void> {
    const entry = this.repo.create({
      userId:      payload.userId,
      action:      payload.action,
      entity:      payload.entity,
      entityId:    payload.entityId,
      beforeState: payload.beforeState,
      afterState:  payload.afterState,
      ipAddress:   payload.ip,
      userAgent:   payload.userAgent,
    });
    await this.repo.save(entry);
  }

  async findAll(filters: {
    userId?: string;
    action?: string;
    entity?: string;
    from?: Date;
    to?: Date;
    limit?: number;
    offset?: number;
  }) {
    const qb = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.user', 'u')
      .orderBy('a.created_at', 'DESC');

    if (filters.userId) qb.andWhere('a.user_id = :uid',   { uid:    filters.userId });
    if (filters.action) qb.andWhere('a.action = :action', { action: filters.action });
    if (filters.entity) qb.andWhere('a.entity = :entity', { entity: filters.entity });
    if (filters.from)   qb.andWhere('a.created_at >= :f', { f:      filters.from });
    if (filters.to)     qb.andWhere('a.created_at <= :t', { t:      filters.to });

    qb.take(filters.limit ?? 50).skip(filters.offset ?? 0);
    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }
}