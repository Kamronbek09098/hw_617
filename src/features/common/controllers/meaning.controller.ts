import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { CreateMeaningDto } from "@/features/common/dtos/meaning/create-meaning.dto";
import { UpdateMeaningDto } from "@/features/common/dtos/meaning/update-meaning.dto";
import { Example } from "@/features/common/entities/example.entity";
import { Meaning } from "@/features/common/entities/meaning.entity";
import { Word } from "@/features/common/entities/word.entity";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("meanings")
@ApiBearerAuth()
export class MeaningController {
  @Get("list")
  async getAll() {
    return Meaning.find({
      relations: { word: true },
      order: { position: "ASC", id: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const meaning = await Meaning.findOne({
      where: { id },
      relations: { word: true, examples: true },
    });
    DoesNotExistException.ThrowIfNull(
      meaning,
      "Meaning with given id not found.",
    );

    return meaning;
  }

  @Post("create")
  async create(@Body() payload: CreateMeaningDto) {
    DoesNotExistException.ThrowIfNot(
      await Word.existsBy({ id: payload.wordId }),
      "Word with given id not found.",
    );

    return Meaning.save(
      Meaning.create({
        wordId: payload.wordId,
        shortValue: payload.shortValue,
        value: payload.value,
        normalizedValue: payload.normalizedValue,
        notes: payload.notes,
        cefrLevel: payload.cefrLevel,
        position: payload.position ?? 1,
      }),
    );
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdateMeaningDto,
  ) {
    const meaning = await Meaning.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      meaning,
      "Meaning with given id not found.",
    );

    if (payload.wordId !== undefined) {
      DoesNotExistException.ThrowIfNot(
        await Word.existsBy({ id: payload.wordId }),
        "Word with given id not found.",
      );
    }

    Object.assign(meaning, payload);
    return Meaning.save(meaning);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const meaning = await Meaning.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      meaning,
      "Meaning with given id not found.",
    );

    if (await Example.existsBy({ meaningId: id })) {
      throw new ConflictException(
        "Meaning contains examples and cannot be deleted.",
      );
    }

    await meaning.remove();
    return { message: "Meaning deleted" };
  }
}
