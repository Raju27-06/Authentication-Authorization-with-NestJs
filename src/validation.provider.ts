import { Provider, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';

export const validationProvider: Provider = {
  provide: APP_PIPE,
  useValue: new ValidationPipe({ whitelist: true, transform: true }),
};
