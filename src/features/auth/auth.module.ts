import {Module} from "@nestjs/common";
import {RegisterHandler} from "./user/register/register.handler";
import {LoginHandler} from "./user/login/login.handler";
import {UserController} from "@/features/auth/user/user.controller";
import {VerifyOtpHandler} from "@/features/auth/user/verify-otp/verify-otp.handler";
import {SetPasswordHandler} from "@/features/auth/user/set-password/set-password.handler";
import {RolesController} from "./roles.controller";
import {PermissionsController} from "./permissions.controller";
import {UsersController} from "./users.controller";
import {CacheModule} from "@nestjs/cache-manager";

@Module({
    imports: [
        CacheModule.register({
            ttl: 1000 * 60 * 30,
        }),
    ],
    controllers: [
        UserController,
        RolesController,
        PermissionsController,
        UsersController,
    ],
    providers: [
        RegisterHandler,
        VerifyOtpHandler,
        SetPasswordHandler,
        LoginHandler
    ]
})
export class AuthModule {
}