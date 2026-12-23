import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Authority } from '../../member/entities/authority.entity';
import { MENU_LINK_KEY } from './auth.decorator';
import { RolesEnum } from './roles.enum';

/**
 * A route marked with MenuLink requires an authority row for a live menu
 * with that link. Administrators skip the check.
 */
@Injectable()
export class MenuGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Authority)
    private readonly authorityRepository: Repository<Authority>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const link = this.reflector.getAllAndOverride<string>(MENU_LINK_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!link) {
      return true;
    }

    const member = context.switchToHttp().getRequest().member;
    if (!member || member.role === RolesEnum.admin) {
      return true;
    }

    const granted = await this.authorityRepository
      .createQueryBuilder('authority')
      .innerJoin('authority.menu', 'menu')
      .where('authority.memberId = :memberId', { memberId: member.id })
      .andWhere('menu.link = :link', { link })
      .andWhere('menu.deletedAt IS NULL')
      .getCount();

    if (!granted) {
      throw new ForbiddenException({
        message: '이 메뉴에 대한 권한이 없습니다.',
      });
    }

    return true;
  }
}
