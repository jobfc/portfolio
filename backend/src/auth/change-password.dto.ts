import { IsString, Length } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class ChangePasswordDto {
  @ApiProperty({ minLength: 12, maxLength: 200, writeOnly: true })
  @IsString()
  @Length(12, 200)
  currentPassword!: string

  @ApiProperty({ minLength: 12, maxLength: 200, writeOnly: true })
  @IsString()
  @Length(12, 200)
  newPassword!: string
}
