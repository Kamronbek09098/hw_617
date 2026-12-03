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
  Query,
} from "@nestjs/common";
import { ApiBearerAuth, ApiPropertyOptional } from "@nestjs/swagger";
import { ILike, Not } from "typeorm";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";
import { Language } from "@/features/common/entities/language.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import { Word } from "@/features/common/entities/word.entity";
import { CreatePartOfSpeechDto } from "@/features/common/dtos/part-of-speech/create-part-of-speech.dto";
import { UpdatePartOfSpeechDto } from "@/features/common/dtos/part-of-speech/update-part-of-speech.dto";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

class PartOfSpeechListQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  languageId?: number;
}

@Controller("parts-of-speech")
@ApiBearerAuth()
export class PartOfSpeechController {
  @Get("list")
  async getAll(@Query() filters: PartOfSpeechListQuery) {
    return PartOfSpeech.find({
      where: filters.languageId ? { languageId: filters.languageId } : {},
      order: { position: "ASC", title: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const partOfSpeech = await PartOfSpeech.findOne({
      where: { id },
      relations: { language: true, propertyCategories: true },
    });
    DoesNotExistException.ThrowIfNull(
      partOfSpeech,
      "Part of speech with given id not found.",
    );

    return partOfSpeech;
  }

  @Post("create")
  async create(@Body() payload: CreatePartOfSpeechDto) {
    const language = await Language.findOneBy({ id: payload.languageId });
    DoesNotExistException.ThrowIfNull(
      language,
      "Language with given id not found.",
    );

    const duplicate = await PartOfSpeech.findOneBy({
      languageId: payload.languageId,
      title: ILike(payload.title),
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Part of speech title already exists for this language",
    );

    return PartOfSpeech.save(PartOfSpeech.create(payload));
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdatePartOfSpeechDto,
  ) {
    const partOfSpeech = await PartOfSpeech.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      partOfSpeech,
      "Part of speech with given id not found.",
    );

    if (payload.languageId !== undefined) {
      const language = await Language.findOneBy({ id: payload.languageId });
      DoesNotExistException.ThrowIfNull(
        language,
        "Language with given id not found.",
      );
      if (payload.languageId !== partOfSpeech.languageId) {
        const partOfSpeechWithCategories = await PartOfSpeech.findOne({
          where: { id },
          relations: { propertyCategories: true },
        });
        if (
          partOfSpeechWithCategories?.propertyCategories.some(
            (category) => category.languageId !== payload.languageId,
          )
        ) {
          throw new ConflictException(
            "Part of speech cannot be moved while assigned to categories from another language",
          );
        }
      }
    }

    Object.assign(partOfSpeech, payload);
    const duplicate = await PartOfSpeech.findOne({
      where: {
        id: Not(id),
        languageId: partOfSpeech.languageId,
        title: ILike(partOfSpeech.title),
      },
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Part of speech title already exists for this language",
    );

    return PartOfSpeech.save(partOfSpeech);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const partOfSpeech = await PartOfSpeech.findOne({
      where: { id },
      relations: { propertyCategories: true },
    });
    DoesNotExistException.ThrowIfNull(
      partOfSpeech,
      "Part of speech with given id not found.",
    );

    if (await Word.existsBy({ partOfSpeechId: id })) {
      throw new ConflictException(
        "Part of speech is used by words and cannot be deleted",
      );
    }

    if (partOfSpeech.propertyCategories.length) {
      await PartOfSpeech.createQueryBuilder()
        .relation(PartOfSpeech, "propertyCategories")
        .of(id)
        .remove(partOfSpeech.propertyCategories);
    }

    await partOfSpeech.remove();
    return { message: "Part of speech deleted" };
  }

  @Post(":id/property-categories/:categoryId")
  async addPropertyCategory(
    @Param("id", ParseIntPipe) id: number,
    @Param("categoryId", ParseIntPipe) categoryId: number,
  ) {
    const partOfSpeech = await PartOfSpeech.findOne({
      where: { id },
      relations: { propertyCategories: true },
    });
    DoesNotExistException.ThrowIfNull(
      partOfSpeech,
      "Part of speech with given id not found.",
    );

    const category = await PropertyCategory.findOneBy({ id: categoryId });
    DoesNotExistException.ThrowIfNull(
      category,
      "Property category with given id not found.",
    );
    if (category.languageId !== partOfSpeech.languageId) {
      throw new ConflictException(
        "Part of speech and property category must belong to the same language",
      );
    }
    if (
      partOfSpeech.propertyCategories.some((item) => item.id === categoryId)
    ) {
      throw new ConflictException("Property category is already assigned");
    }

    partOfSpeech.propertyCategories.push(category);
    await partOfSpeech.save();
    return { message: "Property category assigned" };
  }

  @Delete(":id/property-categories/:categoryId")
  async removePropertyCategory(
    @Param("id", ParseIntPipe) id: number,
    @Param("categoryId", ParseIntPipe) categoryId: number,
  ) {
    const partOfSpeech = await PartOfSpeech.findOne({
      where: { id },
      relations: { propertyCategories: true },
    });
    DoesNotExistException.ThrowIfNull(
      partOfSpeech,
      "Part of speech with given id not found.",
    );

    const assigned = partOfSpeech.propertyCategories.some(
      (item) => item.id === categoryId,
    );
    DoesNotExistException.ThrowIfNot(
      assigned,
      "Property category is not assigned",
    );

    partOfSpeech.propertyCategories = partOfSpeech.propertyCategories.filter(
      (item) => item.id !== categoryId,
    );
    await partOfSpeech.save();
    return { message: "Property category removed" };
  }
}
