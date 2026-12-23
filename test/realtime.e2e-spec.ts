import { io, Socket } from 'socket.io-client';
import {
  bearer,
  createTestApp,
  logIn,
  signUp,
  TestContext,
} from './support/test-app';

describe('Realtime (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(async () => {
    await ctx.close();
  });

  const connect = async (token: string): Promise<Socket> => {
    const socket = io(await ctx.app.getUrl(), {
      auth: { token },
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
    });
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('connect timeout')),
        5000,
      );
      socket.once('connect', () => {
        clearTimeout(timer);
        resolve();
      });
      socket.once('connect_error', (error) => {
        clearTimeout(timer);
        reject(error);
      });
    });
    return socket;
  };

  it('rejects a socket without a valid token', async () => {
    const socket = io(await ctx.app.getUrl(), {
      auth: { token: 'not-a-token' },
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
    });
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 5000);
      socket.once('connect', () => {
        clearTimeout(timer);
        reject(new Error('socket connected'));
      });
      socket.once('connect_error', () => {
        clearTimeout(timer);
        resolve();
      });
    });
    socket.close();
  });

  it('tells the member when the session is revoked', async () => {
    const member = await signUp(ctx);
    const { accessToken } = await logIn(ctx, member);
    const socket = await connect(accessToken);
    const revoked = new Promise<{ memberId: number }>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('event timeout')), 5000);
      socket.once('session.revoked', (payload) => {
        clearTimeout(timer);
        resolve(payload);
      });
    });

    await ctx
      .http()
      .post('/members/logout')
      .set(...bearer(accessToken))
      .expect(200);

    await expect(revoked).resolves.toEqual({ memberId: member.id });
    socket.close();
  });

  it('answers session.check and closes it after logout', async () => {
    const member = await signUp(ctx);
    const { accessToken } = await logIn(ctx, member);
    const socket = await connect(accessToken);

    await expect(
      socket.timeout(5000).emitWithAck('session.check'),
    ).resolves.toEqual({ memberId: member.id, role: 'user' });

    await ctx
      .http()
      .post('/members/logout')
      .set(...bearer(accessToken))
      .expect(200);

    await expect(
      socket.timeout(5000).emitWithAck('session.check'),
    ).rejects.toThrow();
    socket.close();
  });
});
