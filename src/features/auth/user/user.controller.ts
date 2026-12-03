import {Body, Controller, Post} from "@nestjs/common";
import {RegisterRequest} from "@/features/auth/user/register/register.request";
import {CommandBus, QueryBus} from "@nestjs/cqrs";
import {LoginRequest} from "@/features/auth/user/login/login.request";
import {VerifyOtpRequest} from "@/features/auth/user/verify-otp/verify-otp.request";
import {SetPasswordRequest} from "@/features/auth/user/set-password/set-password.request";
import {Public} from "@core/decorators/public.decorator";

@Controller('auth')
export class UserController {
    constructor(
        private cmdBus: CommandBus,
        private queryBus: QueryBus
    ) {
    }

    @Post('register')
    @Public()
    async register(@Body() payload: RegisterRequest) {
        return await this.cmdBus.execute(payload.toCommand());
    }

    @Post('verify')
    @Public()
    async verify(@Body() payload: VerifyOtpRequest) {
        return await this.cmdBus.execute(payload.toCommand());
    }

    @Post('set-password')
    @Public()
    async setPassword(@Body() payload: SetPasswordRequest) {
        return await this.cmdBus.execute(payload.toCommand());
    }

    @Post('login')
    @Public()
    async login(@Body() payload: LoginRequest) {
        return await this.cmdBus.execute(payload.toCommand());
    }
}