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
import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";
import { ILike, Not } from "typeorm";
import { CreatePropertyCategoryDto } from "@/features/common/dtos/property-category/create-property-category.dto";
import { UpdatePropertyCategoryDto } from "@/features/common/dtos/property-category/update-property-category.dto";
import { Language } from "@/features/common/entities/language.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { Property } from "@/features/common/entities/property.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import { AlreadyExistsException } from "@core/exceptions/already-exists.exception";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

class PropertyCategoryListQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  languageId?: number;
}

@Controller("property-categories")
@ApiBearerAuth()
export class PropertyCategoryController {
  @Get("list")
  async getAll(@Query() filters: PropertyCategoryListQuery) {
    return PropertyCategory.find({
      where: filters.languageId ? { languageId: filters.languageId } : {},
      order: { position: "ASC", title: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const category = await PropertyCategory.findOne({
      where: { id },
      relations: { language: true, partsOfSpeech: true },
    });
    DoesNotExistException.ThrowIfNull(
      category,
      "Property category with given id not found.",
    );

    return category;
  }

  @Post("create")
  async create(@Body() payload: CreatePropertyCategoryDto) {
    const language = await Language.findOneBy({ id: payload.languageId });
    DoesNotExistException.ThrowIfNull(
      language,
      "Language with given id not found.",
    );

    const duplicate = await PropertyCategory.findOneBy({
      languageId: payload.languageId,
      title: ILike(payload.title),
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Property category title already exists for this language",
    );

    return PropertyCategory.save(PropertyCategory.create(payload));
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdatePropertyCategoryDto,
  ) {
    const category = await PropertyCategory.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      category,
      "Property category with given id not found.",
    );

    if (payload.languageId !== undefined) {
      const language = await Language.findOneBy({ id: payload.languageId });
      DoesNotExistException.ThrowIfNull(
        language,
        "Language with given id not found.",
      );
      if (payload.languageId !== category.languageId) {
        const categoryWithPartsOfSpeech = await PropertyCategory.findOne({
          where: { id },
          relations: { partsOfSpeech: true },
        });
        if (
          categoryWithPartsOfSpeech?.partsOfSpeech.some(
            (partOfSpeech) => partOfSpeech.languageId !== payload.languageId,
          )
        ) {
          throw new ConflictException(
            "Property category cannot be moved while assigned to parts of speech from another language",
          );
        }
      }
    }

    Object.assign(category, payload);
    const duplicate = await PropertyCategory.findOne({
      where: {
        id: Not(id),
        languageId: category.languageId,
        title: ILike(category.title),
      },
    });
    AlreadyExistsException.ThrowIf(
      !!duplicate,
      "Property category title already exists for this language",
    );

    return PropertyCategory.save(category);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const category = await PropertyCategory.findOne({
      where: { id },
      relations: { partsOfSpeech: true },
    });
    DoesNotExistException.ThrowIfNull(
      category,
      "Property category with given id not found.",
    );

    const propertyCount = await Property.countBy({ categoryId: id });
    if (propertyCount) {
      throw new ConflictException(
        "Property category contains properties and cannot be deleted",
      );
    }

    if (category.partsOfSpeech.length) {
      await Promise.all(
        category.partsOfSpeech.map((partOfSpeech) =>
          PartOfSpeech.createQueryBuilder()
            .relation(PartOfSpeech, "propertyCategories")
            .of(partOfSpeech.id)
            .remove(id),
        ),
      );
    }

    await category.remove();
    return { message: "Property category deleted" };
  }
}
