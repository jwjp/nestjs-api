import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';

// Keys used to check authorization values via Reflector
export const ROLES_KEY = 'roles';
export const PUBLIC_KEY = 'public';
export const MENU_LINK_KEY = 'menuLink';

// Read the argument values from Reflector using the key
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
export const Public = () => SetMetadata(PUBLIC_KEY, true);

/**
 * The member needs an authority row whose menu link equals this path.
 * Administrators are not checked.
 */
export const MenuLink = (link: string) => SetMetadata(MENU_LINK_KEY, link);

/**
 * The member AuthGuard loaded for this request
 */
export interface AuthenticatedMember {
  id: number;
  role: string;
}

export const CurrentMember = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedMember =>
    context.switchToHttp().getRequest().member,
);
