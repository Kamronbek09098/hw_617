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
import { CreateWordDto } from "@/features/common/dtos/word/create-word.dto";
import { UpdateWordDto } from "@/features/common/dtos/word/update-word.dto";
import { Dictionary } from "@/features/common/entities/dictionary.entity";
import { Meaning } from "@/features/common/entities/meaning.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { Word } from "@/features/common/entities/word.entity";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

@Controller("words")
@ApiBearerAuth()
export class WordController {
  @Get("list")
  async getAll() {
    return Word.find({
      relations: { dictionary: true, partOfSpeech: true },
      order: { id: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const word = await Word.findOne({
      where: { id },
      relations: { dictionary: true, partOfSpeech: true },
    });
    DoesNotExistException.ThrowIfNull(word, "Word with given id not found.");

    return word;
  }

  @Post("create")
  async create(@Body() payload: CreateWordDto) {
    await this.ensureReferencesExist(
      payload.dictionaryId,
      payload.partOfSpeechId,
    );

    return Word.getRepository().manager.transaction(async (manager) => {
      const word = manager.create(Word, payload);
      const savedWord = await manager.save(word);
      await manager.increment(
        Dictionary,
        { id: payload.dictionaryId },
        "wordCount",
        1,
      );
      return savedWord;
    });
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdateWordDto,
  ) {
    const word = await Word.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(word, "Word with given id not found.");

    const dictionaryId = payload.dictionaryId ?? word.dictionaryId;
    const partOfSpeechId = payload.partOfSpeechId ?? word.partOfSpeechId;
    const previousDictionaryId = word.dictionaryId;
    await this.ensureReferencesExist(dictionaryId, partOfSpeechId);

    return Word.getRepository().manager.transaction(async (manager) => {
      const updatedWord = manager.merge(Word, word, payload);
      const savedWord = await manager.save(updatedWord);
      if (dictionaryId !== previousDictionaryId) {
        await manager.decrement(
          Dictionary,
          { id: previousDictionaryId },
          "wordCount",
          1,
        );
        await manager.increment(
          Dictionary,
          { id: dictionaryId },
          "wordCount",
          1,
        );
      }
      return savedWord;
    });
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const word = await Word.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(word, "Word with given id not found.");

    if (await Meaning.existsBy({ wordId: id })) {
      throw new ConflictException(
        "Word contains meanings and cannot be deleted.",
      );
    }

    await Word.getRepository().manager.transaction(async (manager) => {
      await manager.remove(word);
      await manager.decrement(
        Dictionary,
        { id: word.dictionaryId },
        "wordCount",
        1,
      );
    });
    return { message: "Word deleted" };
  }

  private async ensureReferencesExist(
    dictionaryId: number,
    partOfSpeechId: number,
  ) {
    const [dictionary, partOfSpeech] = await Promise.all([
      Dictionary.findOneBy({ id: dictionaryId }),
      PartOfSpeech.findOneBy({ id: partOfSpeechId }),
    ]);
    DoesNotExistException.ThrowIf(
      !dictionary || !partOfSpeech,
      "Dictionary or part of speech with given id not found.",
    );
  }
}
