import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService, type DepartmentRole } from './auth.service.js';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: DepartmentRole[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class StaffRolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<DepartmentRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const authHeader: string = req.headers['authorization'] || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Staff authentication token required');
    }

    const user = this.authService.verifyToken(authHeader.slice(7));
    req.staff = user;
    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException(`Role ${user.role} is not authorized for this action`);
    }
    return true;
  }
}