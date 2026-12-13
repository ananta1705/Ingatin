import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  userId: string;
  email: string;
}

interface AuthenticatedRequest {
  user?: AuthenticatedUser;
}

/**
 * Mengambil identitas user terautentikasi dari request hasil validasi JwtStrategy.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new Error('Authenticated user not found on request');
    }
    return request.user;
  },
);
