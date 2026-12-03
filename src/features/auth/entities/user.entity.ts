import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  BaseEntity,
} from "typeorm";
import { Gender } from "@core/enums/gender.enum";
import { UserRole } from "@/features/auth/entities/user-role.entity";
import { UserPermission } from "@/features/auth/entities/user-permission.entity";
import { Otp } from "@/features/auth/entities/otp.entity";

@Entity("users")
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 64, unique: true })
  username: string;

  @Column({ name: "first_name", length: 32 })
  firstName: string;

  @Column({ name: "last_name", length: 32 })
  lastName: string;

  @Column({ name: "profile_image", length: 256, nullable: true })
  profileImage?: string | null;

  @Column({ type: "enum", enum: Gender, enumName: "gender" })
  gender: Gender;

  @Column({ name: "birth_date", type: "date" })
  birthDate: string;

  @Column({ length: 128 })
  password: string;

  @Column({ name: "phone_number", length: 32 })
  phoneNumber: string;

  @OneToMany(() => UserRole, (ur) => ur.user)
  userRoles: UserRole[];

  @OneToMany(() => UserPermission, (ur) => ur.user)
  userPermissions: UserPermission[];

  @OneToMany(() => Otp, (otp) => otp.user)
  otps: Otp[];
}
