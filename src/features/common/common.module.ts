import { Module } from "@nestjs/common";
import { LanguageController } from "@/features/common/controllers/language.controller";
import { PartOfSpeechController } from "@/features/common/controllers/part-of-speech.controller";
import { PropertyCategoryController } from "@/features/common/controllers/property-category.controller";
import { PropertyController } from "@/features/common/controllers/property.controller";
import { DictionaryController } from "@/features/common/controllers/dictionary.controller";
import { WordController } from "@/features/common/controllers/word.controller";
import { MeaningController } from "@/features/common/controllers/meaning.controller";
import { ExampleController } from "@/features/common/controllers/example.controller";

@Module({
  controllers: [
    LanguageController,
    PartOfSpeechController,
    PropertyCategoryController,
    PropertyController,
    DictionaryController,
    WordController,
    MeaningController,
    ExampleController,
  ],
})
export class CommonModule {}
