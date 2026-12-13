import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';

/**
 * Mengonfigurasi middleware keamanan, validasi DTO, prefix global, dan CORS.
 * Dipisah ke fungsi bersama agar konfigurasi aplikasi utama dan tes e2e identik.
 */
export function configureApp(app: INestApplication): void {
  const configService = app.get(ConfigService);

  // Pasang header keamanan HTTP (X-Content-Type-Options, X-Frame-Options, CSP dasar, dll.)
  app.use(helmet());

  app.setGlobalPrefix('api');

  // Validasi DTO global: buang field tak dikenal dan tolak payload dengan properti asing (cegah mass assignment)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Batasi CORS hanya ke origin frontend dari environment agar API tidak diakses sembarang domain
  const frontendUrl = configService.get<string>(
    'FRONTEND_URL',
    'http://localhost:3000',
  );
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
  });
}
