import {
  Injectable, UnauthorizedException, Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from 'src/users/ users.service';
import { AuditService } from '../audit/audit.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async login(user: User, ip: string, userAgent: string) {
    const payload = { sub: user.id, email: user.email, role: user.role.name };
    const accessToken  = this.jwtService.sign(payload);
    const refreshToken = await this.createRefreshToken(user);

    await this.usersService.updateLastLogin(user.id);
    await this.auditService.log({
      userId: user.id, action: 'LOGIN',
      entity: 'users', entityId: user.id, ip, userAgent,
    });

    this.logger.log(`Login: ${user.email}`);
    const { passwordHash: _, ...safeUser } = user as any;
    return { accessToken, refreshToken, user: safeUser };
  }

  async refreshAccessToken(rawToken: string) {
    const tokenHash = this.hashToken(rawToken);
    const record = await this.refreshTokenRepo.findOne({
      where: { tokenHash, revoked: false },
      relations: { user: { role: true } },
    });
    if (!record || record.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    const payload = {
      sub: record.user.id,
      email: record.user.email,
      role: record.user.role.name,
    };
    return { accessToken: this.jwtService.sign(payload) };
  }

  async logout(userId: string) {
    await this.refreshTokenRepo.update({ userId, revoked: false }, { revoked: true });
    await this.auditService.log({
      userId, action: 'LOGOUT', entity: 'users', entityId: userId,
    });
  }

  private async createRefreshToken(user: User): Promise<string> {
    const raw = crypto.randomBytes(48).toString('hex');
    const expiryDays = this.configService.get<number>('jwt.refreshExpiryDays', 7);
    const record = this.refreshTokenRepo.create({
      userId: user.id,
      tokenHash: this.hashToken(raw),
      expiresAt: new Date(Date.now() + expiryDays * 86_400_000),
    });
    await this.refreshTokenRepo.save(record);
    return raw;
  }

  private hashToken(raw: string): string {
    return crypto.createHash('sha256').update(raw).digest('hex');
  }
}