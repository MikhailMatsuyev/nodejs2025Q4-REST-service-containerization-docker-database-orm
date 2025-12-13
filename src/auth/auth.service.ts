import {
  Injectable,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import * as bcrypt from 'bcrypt';
import { LoggingService } from '../common/logging/logging.service';

interface TokenPayload {
  userId: string;
  login: string;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private loggingService: LoggingService,
  ) {}

  async signup(signupDto: SignupDto) {
    const { login, password } = signupDto;

    // Проверяем, существует ли пользователь
    const existingUser = await this.prisma.user.findUnique({
      where: { login },
    });

    if (existingUser) {
      throw new ConflictException('User with this login already exists');
    }

    // Хэшируем пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаём пользователя
    const user = await this.prisma.user.create({
      data: {
        login,
        password: hashedPassword,
      },
    });

    this.loggingService.log(`New user registered: ${login}`, 'AuthService');

    // Возвращаем пользователя без пароля (по формату теста - id на верхнем уровне)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pwd, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async login(loginDto: LoginDto) {
    const { login, password } = loginDto;

    // Находим пользователя
    const user = await this.prisma.user.findUnique({
      where: { login },
    });

    if (!user) {
      // 403 по заданию для неверных credentials
      throw new ForbiddenException('Invalid credentials');
    }

    // Проверяем пароль
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // 403 по заданию для неверных credentials
      throw new ForbiddenException('Invalid credentials');
    }

    this.loggingService.log(`User logged in: ${login}`, 'AuthService');

    // Генерируем пару токенов
    const tokens = this.generateTokens(user.id, user.login);

    // Возвращаем токены (без user объекта - по формату тестов)
    return tokens;
  }

  async refresh(refreshDto: RefreshDto) {
    const { refreshToken } = refreshDto;

    // Верифицируем refresh token
    let payload: TokenPayload;
    try {
      payload = this.jwtService.verify<TokenPayload>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      // 403 для невалидного или истёкшего токена
      throw new ForbiddenException('Invalid or expired refresh token');
    }

    // Проверяем, существует ли пользователь
    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    this.loggingService.log(
      `Token refreshed for user: ${user.login}`,
      'AuthService',
    );

    // Генерируем новую пару токенов
    const tokens = this.generateTokens(user.id, user.login);

    return tokens;
  }

  private generateTokens(userId: string, login: string) {
    const payload: TokenPayload = { userId, login };

    const accessExpiresIn =
      this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '1h';
    const refreshExpiresIn =
      this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d';

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: accessExpiresIn as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: refreshExpiresIn as any,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pwd3, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
