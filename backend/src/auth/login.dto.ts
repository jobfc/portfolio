import { IsString, Length } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class LoginDto {
  @ApiProperty({ minLength: 2, maxLength: 64 })
  @IsString()
  @Length(2, 64)
  username!: string

  @ApiProperty({ minLength: 12, maxLength: 200, writeOnly: true })
  @IsString()
  @Length(12, 200)
  password!: string
}
