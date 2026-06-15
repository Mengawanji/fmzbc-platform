import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email: email.toLowerCase() },
      relations: { role: true }, // Changed from ['role'] to { role: true }
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ 
      where: { id }, 
      relations: { role: true } // Changed from ['role'] to { role: true }
    });
  }

  async findAll(): Promise<User[]> {
    return this.userRepo.find({ 
      relations: { role: true }, // Changed from ['role'] to { role: true }
      order: { createdAt: 'DESC' } 
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepo.update(id, { lastLoginAt: new Date() });
  }

  async update(id: string, updates: Partial<Pick<User, 'firstName' | 'lastName' | 'isActive'>>): Promise<User> {
    await this.userRepo.update(id, updates);
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}