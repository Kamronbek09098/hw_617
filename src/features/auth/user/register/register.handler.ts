import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { RegisterCommand } from "./register.command";
import { User } from "@/features/auth/entities/user.entity";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { Otp } from "@/features/auth/entities/otp.entity";
import argon2 from "argon2";

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  async execute({ payload }: RegisterCommand) {
    const user = await User.findOneBy({ username: payload.username });
    if (user) {
      const otp = await Otp.findOneBy({ userId: user.id });
      if (!otp || otp.isVerified) {
        throw new AlreadyExistsException();
      }

      await user.remove();
    }

    let newUser = User.create({
      ...payload,
      password: await argon2.hash(payload.password),
    });
    newUser = await User.save(newUser);
    const otpCode = new Otp();
    otpCode.userId = newUser.id;

    const randInt = Math.ceil(Math.random() * 999999).toString();
    const code: string[] = [];
    for (let i = randInt.length; i < 6; i++) {
      code.push("0");
    }
    code.push(randInt);

    otpCode.code = code.join("");

    await Otp.save(otpCode);

    console.log(otpCode.code);

    return { ...newUser, password: undefined };
  }
}
