import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { CreateExampleDto } from "@/features/common/dtos/example/create-example.dto";
import { UpdateExampleDto } from "@/features/common/dtos/example/update-example.dto";
import { Example } from "@/features/common/entities/example.entity";
import { Meaning } from "@/features/common/entities/meaning.entity";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("examples")
@ApiBearerAuth()
export class ExampleController {
  @Get("list")
  async getAll() {
    return Example.find({
      relations: { meaning: true },
      order: { id: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const example = await Example.findOne({
      where: { id },
      relations: { meaning: true },
    });
    DoesNotExistException.ThrowIfNull(
      example,
      "Example with given id not found.",
    );

    return example;
  }

  @Post("create")
  async create(@Body() payload: CreateExampleDto) {
    DoesNotExistException.ThrowIfNot(
      await Meaning.existsBy({ id: payload.meaningId }),
      "Meaning with given id not found.",
    );

    return Example.save(
      Example.create({
        meaningId: payload.meaningId,
        value: payload.value,
        usage: payload.usage,
      }),
    );
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdateExampleDto,
  ) {
    const example = await Example.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      example,
      "Example with given id not found.",
    );

    if (payload.meaningId !== undefined) {
      DoesNotExistException.ThrowIfNot(
        await Meaning.existsBy({ id: payload.meaningId }),
        "Meaning with given id not found.",
      );
    }

    Object.assign(example, payload);
    return Example.save(example);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const example = await Example.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      example,
      "Example with given id not found.",
    );

    await example.remove();
    return { message: "Example deleted" };
  }
}
