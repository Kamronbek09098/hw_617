import { SetMetadata } from '@nestjs/common';

export const PermissionKey = 'permission';
export const PermissionDecorator = (...permissions: string[]) =>
    SetMetadata(PermissionKey, permissions.length === 1 ? permissions[0] : permissions);