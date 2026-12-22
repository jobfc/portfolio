import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { AuthService } from './auth.service'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService, private readonly config: ConfigService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest()
    const method = String(request.method ?? 'GET').toUpperCase()
    if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      const origin = request.headers.origin
      const allowedOrigins = (
        this.config.get<string>('FRONTEND_ORIGIN') ?? 'http://localhost:5173'
      )
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)

      if (!origin || !allowedOrigins.includes(origin)) {
        throw new UnauthorizedException('Invalid request origin')
      }
    }
    const token = request.cookies?.portfolio_session
    if (!token) throw new UnauthorizedException('Authentication required')
    request.admin = await this.auth.verify(token)
    return true
  }
}
