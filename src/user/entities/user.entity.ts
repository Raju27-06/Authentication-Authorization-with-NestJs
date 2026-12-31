import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectId,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ModuleDto, Role } from '../dto/user.dto';

@Entity()
export class User {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  name!: string;

  @Column()
  email!: string;

  @Column()
  contactNo!: string;

  @Column()
  password!: string;

  @Column()
  role!: Role;

  @Column({ nullable: true })
  profileImage: string;

  @Column({ nullable: true })
  moduleAccess: ModuleDto;

  @Column()
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
