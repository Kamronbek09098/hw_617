import {CanActivate, ExecutionContext, Injectable} from '@nestjs/common';
import {Reflector} from '@nestjs/core';
import {RequiresKey} from '../decorators/requires.decorator';
import {Permission} from "@/features/auth/entities/permission.entity";
import {Cache} from "@nestjs/cache-manager";
import {PermissionKey} from "@core/decorators/permission.decorator";

@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly cache: Cache,
    ) {
    }

    async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest();
        const requirements = this.reflector.getAllAndOverride(RequiresKey, [context.getHandler(), context.getClass()])
            ?? this.reflector.getAllAndOverride(PermissionKey, [context.getHandler(), context.getClass()]);
        if (!requirements) {
            return true;
        }

        if (Array.isArray(requirements)) {
            const granted = req.user.permissions as string[] | undefined;
            if (granted) {
                return requirements.every((required) => granted.includes(required));
            }
        }

        const requiredPermissions = Array.isArray(requirements)
            ? requirements
            : [requirements];
        if (typeof req.user.permissions === 'object' && Array.isArray(req.user.permissions)) {
            return requiredPermissions.every((required) =>
                req.user.permissions.includes(required),
            );
        }

        let userPermissions: any = await this.cache.get(`permissions:${req.user.id}`);

        if (!userPermissions) {
            const allowedPermissions = await Permission.find({
                relations: {userPermissions: true},
                where: {
                    userPermissions: {
                        userId: req.user.id,
                        isAllowed: true
                    }
                }
            });
            const deniedPermissions = await Permission.find({
                relations: {userPermissions: true},
                where: {
                    userPermissions: {
                        userId: req.user.id,
                        isAllowed: false
                    }
                }
            });
            const rolePermissions = await Permission.find({
                    relations: {rolePermissions: {role: {userRoles: true}}},
                    where: {
                        rolePermissions: {role: {userRoles: {userId: req.user.id}}},
                    },
                }
            );
            userPermissions = [
                ...allowedPermissions.filter(perm => !deniedPermissions.some(denied => denied.id === perm.id)),
                ...rolePermissions.filter(perm => !deniedPermissions.some(denied => denied.id === perm.id)),
            ];
            await this.cache.set(`permissions:${req.user.id}`, userPermissions);
        }
        return requiredPermissions.every((required: string) => {
            const [resource, action] = required.split(':');
            return userPermissions.some((perm: Permission) =>
                perm.resource === resource && perm.action === action,
            );
        });
    }
}
