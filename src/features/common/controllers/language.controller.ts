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
import { ApiBearerAuth, ApiOkResponse } from "@nestjs/swagger";
import { plainToInstance } from "class-transformer";
import { ILike, Not } from "typeorm";
import { LanguageCreateDto } from "@/features/common/dtos/language/language.create.dto";
import { LanguageListDto } from "@/features/common/dtos/language/language.list.dto";
import { LanguageUpdateDto } from "@/features/common/dtos/language/language.update.dto";
import { Language } from "@/features/common/entities/language.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import { Dictionary } from "@/features/common/entities/dictionary.entity";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("languages")
@ApiBearerAuth()
export class LanguageController {
  @Get("list")
  @ApiOkResponse({ type: [LanguageListDto] })
  async getAll() {
    const languages = await Language.find({ order: { title: "ASC" } });
    return plainToInstance(LanguageListDto, languages, {
      excludeExtraneousValues: true,
    });
  }

  @Get("get/:id")
  @ApiOkResponse({ type: LanguageListDto })
  async getById(@Param("id", ParseIntPipe) id: number) {
    const language = await Language.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      language,
      "Language with given id not found.",
    );

    return plainToInstance(LanguageListDto, language, {
      excludeExtraneousValues: true,
    });
  }

  @Post("create")
  async create(@Body() payload: LanguageCreateDto) {
    const duplicate = await Language.findOne({
      where: [
        { title: ILike(payload.title) },
        { nativeTitle: ILike(payload.nativeTitle) },
        { shortCode: ILike(payload.shortCode) },
      ],
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Language title, native title, or code already exists",
    );

    return Language.save(
      Language.create({
        title: payload.title,
        nativeTitle: payload.nativeTitle,
        shortCode: payload.shortCode,
        isRtl: payload.isRtl ?? false,
      }),
    );
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: LanguageUpdateDto,
  ) {
    const language = await Language.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      language,
      "Language with given id not found.",
    );

    Object.assign(language, payload);
    const duplicate = await Language.findOne({
      where: [
        { id: Not(id), title: ILike(language.title) },
        { id: Not(id), nativeTitle: ILike(language.nativeTitle) },
        { id: Not(id), shortCode: ILike(language.shortCode) },
      ],
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Language title, native title, or code already exists",
    );

    return Language.save(language);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const language = await Language.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      language,
      "Language with given id not found.",
    );

    const [
      partOfSpeechCount,
      propertyCategoryCount,
      sourceDictionaryCount,
      targetDictionaryCount,
    ] = await Promise.all([
      PartOfSpeech.countBy({ languageId: id }),
      PropertyCategory.countBy({ languageId: id }),
      Dictionary.countBy({ sourceLanguageId: id }),
      Dictionary.countBy({ targetLanguageId: id }),
    ]);
    if (
      partOfSpeechCount ||
      propertyCategoryCount ||
      sourceDictionaryCount ||
      targetDictionaryCount
    ) {
      throw new ConflictException("Language is in use and cannot be deleted");
    }

    await language.remove();
    return { message: "Language deleted" };
  }
}
