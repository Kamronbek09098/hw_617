import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { typeOrmConfig } from "@core/configs/typeorm.config";
import { CommonModule } from "@/features/common/common.module";
import { CqrsModule } from "@nestjs/cqrs";
import { JwtModule } from "@nestjs/jwt";
import { AuthModule } from "@/features/auth/auth.module";
import { APP_GUARD } from "@nestjs/core";
import { AuthGuard } from "@core/guards/authorization.guard";
import { PermissionGuard } from "@core/guards/permission.guard";
import { CacheModule } from "@nestjs/cache-manager";
import { RoleGuard } from "@core/guards/role.guard";

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          throw new Error("JWT_SECRET environment variable is required");
        }

        return {
          secret,
          signOptions: {
            expiresIn: "1h",
          },
        };
      },
    }),
    TypeOrmModule.forRoot(typeOrmConfig),
    CqrsModule.forRoot(),
    CacheModule.register({
      ttl: 1000 * 60 * 30,
    }),
    AuthModule,
    CommonModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RoleGuard },
    { provide: APP_GUARD, useClass: PermissionGuard },
  ],
})
export class AppModule {}
