import {
  BaseEntity,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { RolePermission } from "./role-permission.entity";
import { UserPermission } from "./user-permission.entity";

@Entity("permissions")
export class Permission extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 32 })
  resource: string;

  @Column({ length: 32 })
  action: string;

  @Column({ nullable: true })
  description?: string | null;

  @OneToMany(() => RolePermission, (rp) => rp.permission)
  rolePermissions: RolePermission[];

  @OneToMany(() => UserPermission, (ur) => ur.permission)
  userPermissions: UserPermission[];
}
