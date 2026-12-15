import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../prisma.service'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private getJwtSecret() {
    const secret = this.config.get<string>('JWT_SECRET')
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 characters')
    }
    return secret
  }

  async login(username: string, password: string) {
    const user = await this.prisma.adminUser.findUnique({ where: { username } })
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid username or password')
    }

    const token = await this.jwt.signAsync(
      { sub: user.id, username: user.username },
      { secret: this.getJwtSecret(), expiresIn: '8h' },
    )
    return { token, user: { id: user.id, username: user.username } }
  }

  async changePassword(
    adminId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: adminId },
    })
    if (!user) throw new UnauthorizedException('Admin account not found')

    const valid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect')
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'The new password must be different from the current password.',
      )
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)
    await this.prisma.adminUser.update({
      where: { id: adminId },
      data: { passwordHash },
    })

    return {
      success: true,
      message:
        'Password changed. Sign in again on other devices; existing sessions expire within 8 hours.',
    }
  }

  async verify(token: string) {
    try {
      return await this.jwt.verifyAsync<{ sub: string; username: string }>(
        token,
        { secret: this.getJwtSecret() },
      )
    } catch {
      throw new UnauthorizedException('Session expired or invalid')
    }
  }
}
