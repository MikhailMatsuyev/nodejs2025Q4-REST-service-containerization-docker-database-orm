import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { IUserResponse } from './interfaces/user.interface';
import { CreateUserDto, UpdatePasswordDto } from './dto/user.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<IUserResponse[]> {
    const users = await this.prisma.user.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return users.map(this.excludePassword);
  }

  async findOne(id: string): Promise<IUserResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return this.excludePassword(user);
  }

  async create(dto: CreateUserDto): Promise<IUserResponse> {
    const user = await this.prisma.user.create({
      data: {
        login: dto.login,
        password: dto.password,
      },
    });
    
    return this.excludePassword(user);
  }

  async update(id: string, dto: UpdatePasswordDto): Promise<IUserResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    if (user.password !== dto.oldPassword) {
      throw new ForbiddenException('Old password is incorrect');
    }
    
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        password: dto.newPassword,
        version: {
          increment: 1,
        },
      },
    });
    
    return this.excludePassword(updatedUser);
  }

  async remove(id: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    await this.prisma.user.delete({
      where: { id },
    });
  }

  private excludePassword(user: any): IUserResponse {
    return {
      id: user.id,
      login: user.login,
      version: user.version,
      createdAt: user.createdAt.getTime(),
      updatedAt: user.updatedAt.getTime(),
    };
  }
}
