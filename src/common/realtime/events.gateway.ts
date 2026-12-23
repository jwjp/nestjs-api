import { Logger, OnModuleDestroy, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ConnectedSocket,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Repository } from 'typeorm';
import { RolesEnum } from '../auth/roles.enum';
import { corsOrigin } from '../../app.setup';
import { Member } from '../../member/entities/member.entity';
import { WsMemberGuard } from './ws-member.guard';
import {
  AuthorityUpdatedEvent,
  DomainEvents,
  FileUploadedEvent,
  MemberRemovedEvent,
  MemberRoleEvent,
  SessionRevokedEvent,
} from './domain-events';

interface AdmittedMember {
  id: number;
  role: string;
  tokenVersion: number;
}

@WebSocketGateway({
  cors: {
    origin: corsOrigin(process.env.CORS_ORIGINS, process.env.NODE_ENV),
  },
})
export class EventsGateway implements OnGatewayInit, OnModuleDestroy {
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(Member)
    private readonly memberRepository: Repository<Member>,
  ) {}

  async onModuleDestroy(): Promise<void> {
    this.server?.disconnectSockets(true);
    if (!this.server) {
      return;
    }
    await new Promise<void>((resolve) => this.server.close(() => resolve()));
  }

  /**
   * The client is told the socket is connected only after this middleware
   * finishes, so the rooms already contain the socket.
   */
  afterInit(server: Server): void {
    server.use((socket, next) => {
      void this.admit(socket)
        .then(() => next())
        .catch((error: Error) => {
          this.logger.debug(
            `Socket rejected: ${error?.message ?? 'unauthorized'}`,
          );
          next(new Error('unauthorized'));
        });
    });
  }

  private async admit(socket: Socket): Promise<void> {
    const token = socket.handshake.auth?.token;
    const payload = await this.jwtService.verifyAsync(token, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET_KEY'),
    });
    const member = await this.memberRepository.findOne({
      select: { id: true, role: true, tokenVersion: true },
      where: { id: payload.id },
    });

    if (!member || member.tokenVersion !== (payload.ver ?? 0)) {
      throw new Error('unauthorized');
    }

    const admitted: AdmittedMember = {
      id: member.id,
      role: member.role,
      tokenVersion: member.tokenVersion,
    };
    socket.data.member = admitted;
    await socket.join(`member:${member.id}`);
    if (member.role === RolesEnum.admin) {
      await socket.join('admins');
    }
  }

  /**
   * The client asks whether this socket still matches the member row.
   * A logout, password change, or removal closes the socket.
   */
  @UseGuards(WsMemberGuard)
  @SubscribeMessage('session.check')
  async sessionCheck(
    @ConnectedSocket() socket: Socket,
  ): Promise<{ memberId: number; role: string }> {
    const admitted = socket.data.member as AdmittedMember;
    const member = await this.memberRepository.findOne({
      select: { id: true, role: true, tokenVersion: true },
      where: { id: admitted.id },
    });

    if (!member || member.tokenVersion !== admitted.tokenVersion) {
      socket.disconnect(true);
      throw new WsException('unauthorized');
    }

    return { memberId: member.id, role: member.role };
  }

  @OnEvent(DomainEvents.sessionRevoked)
  sessionRevoked(payload: SessionRevokedEvent): void {
    this.server
      ?.to(`member:${payload.memberId}`)
      .emit(DomainEvents.sessionRevoked, payload);
  }

  @OnEvent(DomainEvents.memberRole)
  memberRole(payload: MemberRoleEvent): void {
    this.server
      ?.to(`member:${payload.memberId}`)
      .emit(DomainEvents.memberRole, payload);
  }

  @OnEvent(DomainEvents.authorityUpdated)
  authorityUpdated(payload: AuthorityUpdatedEvent): void {
    this.server
      ?.to(`member:${payload.memberId}`)
      .emit(DomainEvents.authorityUpdated, payload);
  }

  @OnEvent(DomainEvents.fileUploaded)
  fileUploaded(payload: FileUploadedEvent): void {
    this.server
      ?.to(`member:${payload.memberId}`)
      .emit(DomainEvents.fileUploaded, payload);
  }

  @OnEvent(DomainEvents.memberRemoved)
  memberRemoved(payload: MemberRemovedEvent): void {
    this.server?.to('admins').emit(DomainEvents.memberRemoved, payload);
  }
}
