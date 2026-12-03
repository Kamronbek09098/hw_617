import { Body, Controller, Post } from "@nestjs/common";
import { RoleCreateDto } from "@/role/dtos/role.create.dto";
import { Role } from "@/features/auth/entities/role.entity";

@Controller("roles")
export class RolePublicController {
  @Post("create")
  async create(@Body() payload: RoleCreateDto) {
    const role = new Role();
    role.title = payload.title;
    role.description = payload.description;
    return Role.save(role);
  }
}
