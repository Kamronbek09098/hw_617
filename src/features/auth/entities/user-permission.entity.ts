import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Permission } from "./permission.entity";

@Entity("user_permissions")
export class UserPermission extends BaseEntity {
  @PrimaryColumn({ name: "user_id" })
  userId: number;

  @ManyToOne(() => User, (user) => user.userPermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "user_id" })
  user: User;

  @PrimaryColumn({ name: "permission_id" })
  permissionId: number;

  @ManyToOne(() => Permission, (permission) => permission.userPermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "permission_id" })
  permission: Permission;

  @Column({ name: "is_allowed" })
  isAllowed: boolean;
}
