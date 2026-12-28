import { Injectable } from '@nestjs/common';
import { compare, genSalt, hash } from 'bcrypt-ts';

@Injectable()
export class CommonService {
  constructor() {}

  public hashPassword = async (password: string) => {
    const salt = await genSalt();
    return await hash(password, salt);
  };

  public comparePassword = async (
    currentPassword: string,
    dbPassword: string,
  ) => {
    return await compare(currentPassword, dbPassword);
  };
}
