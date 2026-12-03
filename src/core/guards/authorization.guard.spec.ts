import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { AuthGuard } from "./authorization.guard";
import { PublicKey } from "../decorators/public.decorator";

describe("AuthGuard", () => {
  const handler = jest.fn();
  const controller = jest.fn();
  let isPublic = false;
  const reflector = {
    getAllAndOverride: (key: string | symbol) => key === PublicKey && isPublic,
  } as unknown as Reflector;
  const jwtService = {
    verify: jest.fn(),
  } as unknown as JwtService;
  const guard = new AuthGuard(jwtService, reflector);

  function context(request: object) {
    return {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => handler,
      getClass: () => controller,
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    isPublic = false;
  });

  it("requires a token on routes that are not public", async () => {
    await expect(guard.canActivate(context({ headers: {} }))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("allows routes marked as public without a token", async () => {
    isPublic = true;

    await expect(guard.canActivate(context({ headers: {} }))).resolves.toBe(
      true,
    );
  });
});
