import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { LoginCommand } from "@/features/auth/user/login/login.command";
import { User } from "@/features/auth/entities/user.entity";
import argon2 from "argon2";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";
import { JwtService } from "@nestjs/jwt";
import { UserPermission } from "@/features/auth/entities/user-permission.entity";
import { UserRole } from "@/features/auth/entities/user-role.entity";
import { RolePermission } from "@/features/auth/entities/role-permission.entity";

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(private jwtService: JwtService) {}

  async execute({ payload }: LoginCommand) {
    const user = await User.findOneBy({ username: payload.login });
    DoesNotExistException.ThrowIfNull(
      user,
      "Username or Password is incorrect",
    );

    const passwordsMatch = await argon2.verify(
      user!.password,
      payload.password,
    );
    DoesNotExistException.ThrowIfNot(
      passwordsMatch,
      "Username or Password is incorrect",
    );

    const userRoles = await UserRole.find({
      relations: { role: true },
      where: { userId: user!.id },
    });
    const roleIds = userRoles.map((userRole) => userRole.roleId);
    const rolePermissions = roleIds.length
      ? await RolePermission.find({
          relations: { permission: true },
          where: roleIds.map((roleId) => ({ roleId })),
        })
      : [];
    const userPermissions = await UserPermission.find({
      relations: { permission: true },
      where: { userId: user!.id },
    });

    const deniedPermissionIds = new Set(
      userPermissions
        .filter((item) => !item.isAllowed)
        .map((item) => item.permissionId),
    );
    const permissions = new Set<string>();

    rolePermissions.forEach((item) => {
      if (item.permission && !deniedPermissionIds.has(item.permissionId)) {
        permissions.add(
          `${item.permission.resource}:${item.permission.action}`,
        );
      }
    });
    userPermissions.forEach((item) => {
      if (item.permission && item.isAllowed) {
        permissions.add(
          `${item.permission.resource}:${item.permission.action}`,
        );
      }
    });
    deniedPermissionIds.forEach((permissionId) => {
      const denied = userPermissions.find(
        (item) => item.permissionId === permissionId,
      );
      if (denied?.permission) {
        permissions.delete(
          `${denied.permission.resource}:${denied.permission.action}`,
        );
      }
    });

    const jwtPayload = {
      id: user!.id,
      roles: userRoles.map((item) => item.role.title),
      permissions: [...permissions],
    };

    const accessToken = this.jwtService.sign(jwtPayload);
    return { accessToken: accessToken };
  }
}
