// src/auth/strategies/jwt.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: any) {
    // Token içinde zaten company_id ve subdomain var, ekstra sorgu yapmaya gerek yok
    // Ancak kullanıcının hala var olduğunu doğrulayalım
    const user = await this.prisma.employee.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('Kullanıcı artık mevcut değil');
    }

    return {
      userId: payload.sub,
      id: payload.sub,
      email: payload.email,
      companyId: payload.company_id,
      subdomain: payload.subdomain,
      company_name: payload.company_name,
      role: payload.role,
      name: payload.name || user.name,
    };
  }
}