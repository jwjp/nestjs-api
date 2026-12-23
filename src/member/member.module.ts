import { Logger, Module } from '@nestjs/common';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';
import { MemberAuthController } from './member-auth.controller';
import { MemberAuthService } from './member-auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Member } from './entities/member.entity';
import { JwtModule } from '@nestjs/jwt';
import { SlackService } from '../common/chat/slack.service';
import { EmailService } from '../common/chat/email.service';
import { Branch } from './entities/branch.entity';
import { Menu } from './entities/menu.entity';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { BranchController } from './branch.controller';
import { BranchService } from './branch.service';
import { JobModule } from '../common/jobs/job.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Member, Menu, Branch]),
    JwtModule,
    JobModule,
  ],
  controllers: [
    MemberAuthController,
    MemberController,
    MenuController,
    BranchController,
  ],
  providers: [
    MemberService,
    MemberAuthService,
    Logger,
    EmailService,
    SlackService,
    MenuService,
    BranchService,
  ],
})
export class MemberModule {}
