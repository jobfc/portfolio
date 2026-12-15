import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { Throttle } from '@nestjs/throttler'
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { LoginDto } from './login.dto'
import { ChangePasswordDto } from './change-password.dto'
import { AuthService } from './auth.service'
import { AdminGuard } from './admin.guard'

type AuthenticatedRequest = Request & {
  admin?: { sub: string; username: string }
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in to the portfolio CMS' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Session cookie created.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(dto.username, dto.password)
    response.cookie('portfolio_session', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api',
      maxAge: 8 * 60 * 60 * 1000,
    })
    return { user: result.user }
  }

  @Post('logout')
  @ApiOperation({ summary: 'Clear the current CMS session' })
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('portfolio_session', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api',
    })
    return { success: true }
  }

  @Get('me')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  @ApiOperation({ summary: 'Get the authenticated admin account' })
  me(@Req() request: AuthenticatedRequest) {
    return {
      user: {
        id: request.admin!.sub,
        username: request.admin!.username,
      },
    }
  }

  @Post('change-password')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  @ApiOperation({ summary: 'Change the authenticated admin password' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({ status: 200, description: 'Password changed.' })
  @ApiResponse({ status: 401, description: 'Current password is incorrect.' })
  changePassword(
    @Body() dto: ChangePasswordDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.auth.changePassword(
      request.admin!.sub,
      dto.currentPassword,
      dto.newPassword,
    )
  }
}
