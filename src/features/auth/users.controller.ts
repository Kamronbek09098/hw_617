import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { Cache } from "@nestjs/cache-manager";
import { User } from "./entities/user.entity";
import { Role } from "./entities/role.entity";
import { Permission } from "./entities/permission.entity";
import { UserRole } from "./entities/user-role.entity";
import { UserPermission } from "./entities/user-permission.entity";
import { UserPermissionRequest } from "./dtos/user-permission.request";
import { UpdateUserRequest } from "./dtos/update-user.request";
import { Requires } from "@core/decorators/requires.decorator";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";
import { Not } from "typeorm";

const userSelect = {
  id: true,
  username: true,
  firstName: true,
  lastName: true,
  profileImage: true,
  gender: true,
  birthDate: true,
  phoneNumber: true,
} as const;

@Controller("users")
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly cache: Cache) {}

  @Get()
  @Requires("user:list")
  getAll() {
    return User.find({
      select: userSelect,
      order: { id: "ASC" },
    });
  }

  @Get(":userId")
  @Requires("user:list")
  async getById(@Param("userId", ParseIntPipe) userId: number) {
    const user = await User.findOne({
      where: { id: userId },
      select: userSelect,
    });
    DoesNotExistException.ThrowIfNull(user, "User not found");
    return user;
  }

  @Patch(":userId")
  @Requires("user:update")
  async update(
    @Param("userId", ParseIntPipe) userId: number,
    @Body() payload: UpdateUserRequest,
  ) {
    const user = await User.findOneBy({ id: userId });
    DoesNotExistException.ThrowIfNull(user, "User not found");

    if (payload.username !== undefined) {
      const exists = await User.findOneBy({
        username: payload.username,
        id: Not(userId),
      });
      AlreadyExistsException.ThrowIf(!!exists, "Username already exists");
    }

    Object.assign(user, payload);
    await user.save();
    const result: Partial<User> = { ...user };
    delete result.password;
    return result;
  }

  @Delete(":userId")
  @Requires("user:delete")
  async removeUser(@Param("userId", ParseIntPipe) userId: number) {
    const user = await User.findOneBy({ id: userId });
    DoesNotExistException.ThrowIfNull(user, "User not found");

    await user.remove();
    await this.cache.del(`permissions:${userId}`);
    return { message: "User deleted" };
  }

  @Post(":userId/roles/:roleId")
  @Requires("user:update")
  async addRole(
    @Param("userId", ParseIntPipe) userId: number,
    @Param("roleId", ParseIntPipe) roleId: number,
  ) {
    const user = await User.findOneBy({ id: userId });
    DoesNotExistException.ThrowIfNull(user, "User not found");

    const role = await Role.findOneBy({ id: roleId });
    DoesNotExistException.ThrowIfNull(role, "Role not found");

    const exists = await UserRole.findOneBy({ userId, roleId });
    AlreadyExistsException.ThrowIf(!!exists, "Role already assigned");

    const assignment = new UserRole();
    assignment.userId = userId;
    assignment.roleId = roleId;
    await assignment.save();
    await this.cache.del(`permissions:${userId}`);

    return { message: "Role assigned" };
  }

  @Delete(":userId/roles/:roleId")
  @Requires("user:update")
  async removeRole(
    @Param("userId", ParseIntPipe) userId: number,
    @Param("roleId", ParseIntPipe) roleId: number,
  ) {
    const assignment = await UserRole.findOneBy({ userId, roleId });
    DoesNotExistException.ThrowIfNull(assignment, "Role is not assigned");

    await assignment.remove();
    await this.cache.del(`permissions:${userId}`);
    return { message: "Role removed" };
  }

  @Post(":userId/permissions/:permissionId")
  @Requires("user:update")
  async setPermission(
    @Param("userId", ParseIntPipe) userId: number,
    @Param("permissionId", ParseIntPipe) permissionId: number,
    @Body() payload: UserPermissionRequest,
  ) {
    const user = await User.findOneBy({ id: userId });
    DoesNotExistException.ThrowIfNull(user, "User not found");

    const permission = await Permission.findOneBy({ id: permissionId });
    DoesNotExistException.ThrowIfNull(permission, "Permission not found");

    let assignment = await UserPermission.findOneBy({ userId, permissionId });
    if (assignment) {
      assignment.isAllowed = payload.isAllowed;
      await assignment.save();
    } else {
      assignment = new UserPermission();
      assignment.userId = userId;
      assignment.permissionId = permissionId;
      assignment.isAllowed = payload.isAllowed;
      await assignment.save();
    }

    await this.cache.del(`permissions:${userId}`);
    return assignment;
  }

  @Delete(":userId/permissions/:permissionId")
  @Requires("user:update")
  async removePermission(
    @Param("userId", ParseIntPipe) userId: number,
    @Param("permissionId", ParseIntPipe) permissionId: number,
  ) {
    const assignment = await UserPermission.findOneBy({ userId, permissionId });
    DoesNotExistException.ThrowIfNull(assignment, "Permission is not assigned");

    await assignment.remove();
    await this.cache.del(`permissions:${userId}`);
    return { message: "Permission override removed" };
  }
}
