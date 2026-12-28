import type { FastifyRequest } from 'fastify';
import type { SafeUser } from '../user/user.service';

export type AuthenticatedRequest = FastifyRequest & { user?: SafeUser };
