import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const frontendOrigins = (
  process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

if (frontendOrigins.length === 0) {
  throw new Error('At least one FRONTEND_ORIGIN must be configured.')
}

for (const frontendOrigin of frontendOrigins) {
  let parsedOrigin: URL

  try {
    parsedOrigin = new URL(frontendOrigin)
  } catch {
    throw new Error(`Invalid FRONTEND_ORIGIN: ${frontendOrigin}`)
  }

  if (parsedOrigin.origin !== frontendOrigin) {
    throw new Error(
      `FRONTEND_ORIGIN must contain only the scheme, host and optional port: ${frontendOrigin}`,
    )
  }
}

  // Validate the configured origin early rather than silently accepting a malformed value.
  let parsedOrigin: URL
  try {
    parsedOrigin = new URL(frontendOrigin)
  } catch {
    throw new Error('FRONTEND_ORIGIN must be a valid absolute URL origin.')
  }
  if (parsedOrigin.origin !== frontendOrigin) {
    throw new Error('FRONTEND_ORIGIN must contain only the scheme, host and optional port.')
  }

  if (process.env.NODE_ENV === 'production') {
    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret || jwtSecret.length < 32) {
      throw new Error('Production requires JWT_SECRET with at least 32 characters.')
    }
  }

  app.use(helmet())
  app.use(cookieParser())
  app.enableCors({
    origins: frontendOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  app.setGlobalPrefix('api')

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Portfolio CMS API')
    .setDescription('Private administration and public portfolio content API.')
    .setVersion('1.0.0')
    .addCookieAuth('portfolio_session', {
      type: 'apiKey',
      in: 'cookie',
      name: 'portfolio_session',
    })
    .build()

  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  })

  app.enableShutdownHooks()
  await app.listen(Number(process.env.PORT ?? 3001), '0.0.0.0')
}

void bootstrap()
