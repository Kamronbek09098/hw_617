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
import { CreateDictionaryDto } from "@/features/common/dtos/dictionary/create-dictionary.dto";
import { UpdateDictionaryDto } from "@/features/common/dtos/dictionary/update-dictionary.dto";
import { Dictionary } from "@/features/common/entities/dictionary.entity";
import { Language } from "@/features/common/entities/language.entity";
import { Word } from "@/features/common/entities/word.entity";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("dictionaries")
@ApiBearerAuth()
export class DictionaryController {
  @Get("list")
  async getAll() {
    return Dictionary.find({
      relations: { sourceLanguage: true, targetLanguage: true },
      order: { id: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const dictionary = await Dictionary.findOne({
      where: { id },
      relations: { sourceLanguage: true, targetLanguage: true },
    });
    DoesNotExistException.ThrowIfNull(
      dictionary,
      "Dictionary with given id not found.",
    );

    return dictionary;
  }

  @Post("create")
  async create(@Body() payload: CreateDictionaryDto) {
    await this.ensureLanguagesExist(
      payload.sourceLanguageId,
      payload.targetLanguageId,
    );

    return Dictionary.save(
      Dictionary.create({
        ...payload,
        wordCount: 0,
      }),
    );
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdateDictionaryDto,
  ) {
    const dictionary = await Dictionary.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      dictionary,
      "Dictionary with given id not found.",
    );

    await this.ensureLanguagesExist(
      payload.sourceLanguageId ?? dictionary.sourceLanguageId,
      payload.targetLanguageId ?? dictionary.targetLanguageId,
    );
    Object.assign(dictionary, payload);
    return Dictionary.save(dictionary);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const dictionary = await Dictionary.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      dictionary,
      "Dictionary with given id not found.",
    );

    if (await Word.existsBy({ dictionaryId: id })) {
      throw new ConflictException(
        "Dictionary contains words and cannot be deleted.",
      );
    }

    await dictionary.remove();
    return { message: "Dictionary deleted" };
  }

  private async ensureLanguagesExist(
    sourceLanguageId: number,
    targetLanguageId: number,
  ) {
    const languageIds = [...new Set([sourceLanguageId, targetLanguageId])];
    const languages = await Promise.all(
      languageIds.map((id) => Language.findOneBy({ id })),
    );
    DoesNotExistException.ThrowIf(
      languages.some((language) => !language),
      "Source or target language not found.",
    );
  }
}
