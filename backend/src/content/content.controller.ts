import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ContentSection } from '@prisma/client'
import { Request } from 'express'
import { AdminGuard } from '../auth/admin.guard'
import { ContentService } from './content.service'
import { CreateContentDto, UpdateContentDto } from './content.dto'
import {
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

type AdminRequest = Request & {
  admin: { sub: string }
}

@Controller('content')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('public')
  publicList() {
    return this.content.publicList()
  }

  @Get('admin/archived')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  archivedList() {
    return this.content.archivedList()
  }

  @Get('admin')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  adminList(@Query('section') section?: ContentSection) {
    return this.content.adminList(section)
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  create(@Body() dto: CreateContentDto) {
    return this.content.create(dto)
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateContentDto,
    @Req() req: AdminRequest,
  ) {
    return this.content.update(id, dto, req.admin.sub)
  }

  @Post('admin/:id/publish')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  publish(@Param('id') id: string, @Req() req: AdminRequest) {
    return this.content.publish(id, req.admin.sub)
  }

  @Post('admin/:id/unpublish')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  unpublish(@Param('id') id: string, @Req() req: AdminRequest) {
    return this.content.unpublish(id, req.admin.sub)
  }

  @Get('admin/:id/revisions')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  revisions(@Param('id') id: string) {
    return this.content.revisions(id)
  }

  @Post('admin/:id/revisions/:revisionId/restore')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  restoreRevision(
    @Param('id') id: string,
    @Param('revisionId') revisionId: string,
    @Req() req: AdminRequest,
  ) {
    return this.content.restoreRevision(id, revisionId, req.admin.sub)
  }

  @Post('admin/:id/restore')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  restoreArchived(@Param('id') id: string, @Req() req: AdminRequest) {
    return this.content.restoreArchived(id, req.admin.sub)
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  @ApiCookieAuth('portfolio_session')
  remove(@Param('id') id: string, @Req() req: AdminRequest) {
    return this.content.remove(id, req.admin.sub)
  }
}
