import { IsBoolean, IsEnum, IsInt, IsObject, IsOptional, IsString, Length, Max, Min } from 'class-validator'
import { ContentSection } from '@prisma/client'

export class CreateContentDto {
  @IsEnum(ContentSection) section!: ContentSection
  @IsString() @Length(1, 140) title!: string
  @IsString() @Length(1, 160) slug!: string
  @IsObject() data!: Record<string, unknown>
  @IsOptional() @IsBoolean() visible?: boolean
  @IsOptional() @IsInt() @Min(0) @Max(10000) sortOrder?: number
}

export class UpdateContentDto {
  @IsOptional() @IsString() @Length(1, 140) title?: string
  @IsOptional() @IsString() @Length(1, 160) slug?: string
  @IsOptional() @IsObject() data?: Record<string, unknown>
  @IsOptional() @IsBoolean() visible?: boolean
  @IsOptional() @IsInt() @Min(0) @Max(10000) sortOrder?: number
}
