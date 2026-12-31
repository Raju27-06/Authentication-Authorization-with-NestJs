import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectId } from 'mongodb';
import { MongoRepository } from 'typeorm';
import { CommonService } from '../services/common/common.service';
import { UserDto } from './dto/user.dto';
import { User } from './entities/user.entity';

export type SafeUser = Omit<User, 'password'>;

const MONGO_DUPLICATE_KEY = 11000;

@Injectable()
export class UserService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: MongoRepository<User>,
    private readonly commonService: CommonService,
  ) {}

  async onModuleInit() {
    await this.userRepository.createCollectionIndex('email', { unique: true });
  }

  async createUser(createUserDto: UserDto): Promise<SafeUser> {
    const user = this.userRepository.create({
      ...createUserDto,
      email: this.normalizeEmail(createUserDto.email),
      password: await this.commonService.hashPassword(createUserDto.password),
    });
    try {
      return this.withoutPassword(await this.userRepository.save(user));
    } catch (error) {
      if ((error as { code?: unknown }).code === MONGO_DUPLICATE_KEY) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  /** Includes the password hash. For login only; never return it to clients. */
  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOneBy({
      email: this.normalizeEmail(email),
    });
  }

  async findById(id: string): Promise<SafeUser | null> {
    if (!ObjectId.isValid(id)) return null;
    const user = await this.userRepository.findOneBy({ _id: new ObjectId(id) });
    return user && this.withoutPassword(user);
  }

  async findAll(): Promise<SafeUser[]> {
    const users = await this.userRepository.find();
    return users.map((user) => this.withoutPassword(user));
  }

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private withoutPassword(user: User): SafeUser {
    const safeUser: Partial<User> = { ...user };
    delete safeUser.password;
    return safeUser as SafeUser;
  }
}
