import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from "@nestjs/common";
import {Request} from "express";
import {JwtService} from "@nestjs/jwt";
import {Reflector} from "@nestjs/core";
import {PublicKey} from "../decorators/public.decorator";


@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private reflector: Reflector,
    ) {
    }

    async canActivate(context: ExecutionContext) {
        const req: Request = context.switchToHttp().getRequest();
        const handler = context.getHandler();
        const classTarget = context.getClass();
        const isPublic = this.reflector.getAllAndOverride(PublicKey, [handler, classTarget]);

        if (isPublic)
            return true;

        if (!req.headers.authorization)
            throw new UnauthorizedException();

        const [bearer, token] = req.headers.authorization.split(" ");
        if (!bearer || bearer !== 'Bearer' || !token)
            throw new UnauthorizedException();

        try {
            (req as Request & {user: unknown}).user = this.jwtService.verify(token);
            return true;
        } catch {
            throw new UnauthorizedException();
        }
    }
}