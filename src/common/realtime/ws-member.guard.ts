import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

/**
 * SubscribeMessage handlers are not covered by the HTTP guards.
 * The connection middleware stores the admitted member on the socket.
 */
@Injectable()
export class WsMemberGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const socket = context.switchToWs().getClient<Socket>();
    if (!socket.data?.member) {
      throw new WsException('unauthorized');
    }
    return true;
  }
}
