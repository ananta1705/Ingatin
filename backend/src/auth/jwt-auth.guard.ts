import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard JWT untuk melindungi seluruh endpoint privat.
 * Token Bearer yang hilang, rusak, atau kedaluwarsa otomatis ditolak dengan HTTP 401.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
