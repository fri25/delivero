import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { normaliserTelephoneBenin, variantesTelephone } from './telephone';

const CLIENT_ROLE_NAME = 'client';
const SALT_ROUNDS = 12;

type UserWithRole = Prisma.UserGetPayload<{ include: { role: true } }>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // dto.telephone is normalised (+229…) by the DTO; older accounts may
    // store the same line as typed.
    const existing = await this.prisma.user.findFirst({
      where: { telephone: { in: variantesTelephone(dto.telephone) } },
    });
    if (existing) {
      throw new ConflictException('Ce numéro de téléphone est déjà utilisé.');
    }

    const emailNormalise = dto.email?.trim().toLowerCase() || null;
    if (emailNormalise) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: emailNormalise },
      });
      if (existingEmail) {
        throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
      }
    }

    const clientRole = await this.prisma.role.findUniqueOrThrow({
      where: { name: CLIENT_ROLE_NAME },
    });
    const passwordHash = await bcrypt.hash(dto.motDePasse, SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        telephone: dto.telephone,
        email: emailNormalise,
        nom: dto.nom,
        passwordHash,
        roleId: clientRole.id,
      },
      include: { role: true },
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    // Any spelling of the number finds the account, whichever spelling it
    // was stored with; a number that is not a Benin one is looked up as typed.
    const normalise = normaliserTelephoneBenin(dto.telephone);
    const user = await this.prisma.user.findFirst({
      where: {
        telephone: {
          in: normalise
            ? variantesTelephone(normalise)
            : [dto.telephone.trim()],
        },
      },
      include: { role: true },
    });

    if (
      !user?.passwordHash ||
      !(await bcrypt.compare(dto.motDePasse, user.passwordHash))
    ) {
      throw new UnauthorizedException('Téléphone ou mot de passe incorrect.');
    }

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { role: true },
    });
    return this.toProfile(user);
  }

  // Also used by OtpService once a code is verified.
  buildAuthResponse(user: UserWithRole) {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      role: user.role.name,
    });
    return { accessToken, user: this.toProfile(user) };
  }

  private toProfile(user: UserWithRole) {
    return {
      id: user.id,
      telephone: user.telephone,
      email: user.email ?? null,
      nom: user.nom,
      role: user.role.name,
    };
  }
}
