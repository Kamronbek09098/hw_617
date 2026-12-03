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
import { Role } from "./entities/role.entity";
import { RolePermission } from "./entities/role-permission.entity";
import { Permission } from "./entities/permission.entity";
import { CreateRoleRequest } from "./dtos/create-role.request";
import { UpdateRoleRequest } from "./dtos/update-role.request";
import { Requires } from "@core/decorators/requires.decorator";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("roles")
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly cache: Cache) {}

  @Get()
  @Requires("role:list")
  getAll() {
    return Role.find({
      relations: { rolePermissions: { permission: true } },
      order: { id: "ASC" },
    });
  }

  @Get(":id")
  @Requires("role:list")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const role = await Role.findOne({
      where: { id },
      relations: { rolePermissions: { permission: true } },
    });
    DoesNotExistException.ThrowIfNull(role, "Role not found");
    return role;
  }

  @Post()
  @Requires("role:create")
  async create(@Body() payload: CreateRoleRequest) {
    const exists = await Role.findOneBy({ title: payload.title });
    AlreadyExistsException.ThrowIf(!!exists, "Role already exists");

    const role = new Role();
    role.title = payload.title;
    role.description = payload.description;
    return role.save();
  }

  @Patch(":id")
  @Requires("role:update")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdateRoleRequest,
  ) {
    const role = await Role.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(role, "Role not found");

    if (payload.title) {
      const exists = await Role.findOne({
        where: { title: payload.title },
      });
      AlreadyExistsException.ThrowIf(
        !!exists && exists.id !== id,
        "Role already exists",
      );
    }

    if (payload.title !== undefined) {
      role.title = payload.title;
    }
    if (payload.description !== undefined) {
      role.description = payload.description;
    }
    const updated = await role.save();
    await this.cache.clear();
    return updated;
  }

  @Delete(":id")
  @Requires("role:delete")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const role = await Role.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(role, "Role not found");

    await role.remove();
    await this.cache.clear();
    return { message: "Role deleted" };
  }

  @Post(":roleId/permissions/:permissionId")
  @Requires("role:update")
  async addPermission(
    @Param("roleId", ParseIntPipe) roleId: number,
    @Param("permissionId", ParseIntPipe) permissionId: number,
  ) {
    const role = await Role.findOneBy({ id: roleId });
    DoesNotExistException.ThrowIfNull(role, "Role not found");

    const permission = await Permission.findOneBy({ id: permissionId });
    DoesNotExistException.ThrowIfNull(permission, "Permission not found");

    const exists = await RolePermission.findOneBy({ roleId, permissionId });
    AlreadyExistsException.ThrowIf(!!exists, "Permission already assigned");

    const assignment = new RolePermission();
    assignment.roleId = roleId;
    assignment.permissionId = permissionId;
    await assignment.save();
    await this.cache.clear();

    return { message: "Permission assigned" };
  }

  @Delete(":roleId/permissions/:permissionId")
  @Requires("role:update")
  async removePermission(
    @Param("roleId", ParseIntPipe) roleId: number,
    @Param("permissionId", ParseIntPipe) permissionId: number,
  ) {
    const assignment = await RolePermission.findOneBy({ roleId, permissionId });
    DoesNotExistException.ThrowIfNull(assignment, "Permission is not assigned");

    await assignment.remove();
    await this.cache.clear();
    return { message: "Permission removed" };
  }
}
