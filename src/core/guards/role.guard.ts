import {CanActivate, ExecutionContext, Injectable} from "@nestjs/common";
import {Request} from "express";
import {Reflector} from "@nestjs/core";
import {RolesKey} from "@core/decorators/roles.decorator";
import {UserType} from "@core/enums/user-type.enum";


@Injectable()
export class RoleGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
    ) {
    }

    canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest<
            Request & {user?: {role?: string; roles?: string[]}}
        >();
        const roles: UserType[] = this.reflector.getAllAndOverride(RolesKey, [context.getHandler(), context.getClass()]);

        if (!roles)
            return true;

        if (req.user?.role && roles.includes(req.user.role as UserType)) {
            return true;
        }
        const assignedRoles = req.user?.roles ?? [];
        return roles.some((role) => assignedRoles.includes(role));
    }
}