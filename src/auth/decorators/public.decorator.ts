import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Lets a route be called without logging in. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
