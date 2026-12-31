import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CommonService } from '../services/common/common.service';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly commonService: CommonService,
    private readonly jwtService: JwtService,
  ) {}

  async login({ email, password }: LoginDto) {
    const user = await this.userService.findByEmail(email);
    const passwordMatches =
      !!user &&
      (await this.commonService.comparePassword(password, user.password));

    // One message for every case, so callers can't tell which emails exist.
    if (!passwordMatches || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
    });
    return { accessToken };
  }
}
