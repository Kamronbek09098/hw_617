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
import { Permission } from "./entities/permission.entity";
import { CreatePermissionRequest } from "./dtos/create-permission.request";
import { UpdatePermissionRequest } from "./dtos/update-permission.request";
import { Requires } from "@core/decorators/requires.decorator";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("permissions")
@ApiBearerAuth()
export class PermissionsController {
  constructor(private readonly cache: Cache) {}

  @Get()
  @Requires("permission:list")
  getAll() {
    return Permission.find({ order: { id: "ASC" } });
  }

  @Get(":id")
  @Requires("permission:list")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const permission = await Permission.findOne({
      where: { id },
      relations: { rolePermissions: { role: true } },
    });
    DoesNotExistException.ThrowIfNull(permission, "Permission not found");
    return permission;
  }

  @Post()
  @Requires("permission:create")
  async create(@Body() payload: CreatePermissionRequest) {
    const exists = await Permission.findOneBy({
      resource: payload.resource,
      action: payload.action,
    });
    AlreadyExistsException.ThrowIf(!!exists, "Permission already exists");

    const permission = new Permission();
    permission.resource = payload.resource;
    permission.action = payload.action;
    permission.description = payload.description;
    const created = await permission.save();
    await this.cache.clear();
    return created;
  }

  @Patch(":id")
  @Requires("permission:update")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdatePermissionRequest,
  ) {
    const permission = await Permission.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(permission, "Permission not found");

    const resource = payload.resource ?? permission.resource;
    const action = payload.action ?? permission.action;
    const exists = await Permission.findOneBy({ resource, action });
    AlreadyExistsException.ThrowIf(
      !!exists && exists.id !== id,
      "Permission already exists",
    );

    if (payload.resource !== undefined) {
      permission.resource = payload.resource;
    }
    if (payload.action !== undefined) {
      permission.action = payload.action;
    }
    if (payload.description !== undefined) {
      permission.description = payload.description;
    }
    const updated = await permission.save();
    await this.cache.clear();
    return updated;
  }

  @Delete(":id")
  @Requires("permission:delete")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const permission = await Permission.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(permission, "Permission not found");

    await permission.remove();
    await this.cache.clear();
    return { message: "Permission deleted" };
  }
}
