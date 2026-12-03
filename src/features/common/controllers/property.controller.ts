import {
  Body,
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
import { CreatePropertyDto } from "@/features/common/dtos/property/create-property.dto";
import { UpdatePropertyDto } from "@/features/common/dtos/property/update-property.dto";
import { Property } from "@/features/common/entities/property.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import { DoesNotExistException } from "@core/exceptions/does-not-exist.exception";

class PropertyListQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  categoryId?: number;
}

@Controller("properties")
@ApiBearerAuth()
export class PropertyController {
  @Get("list")
  async getAll(@Query() filters: PropertyListQuery) {
    return Property.find({
      where: filters.categoryId ? { categoryId: filters.categoryId } : {},
      order: { position: "ASC", value: "ASC" },
    });
  }

  @Get("get/:id")
  async getById(@Param("id", ParseIntPipe) id: number) {
    const property = await Property.findOne({
      where: { id },
      relations: { category: true },
    });
    DoesNotExistException.ThrowIfNull(
      property,
      "Property with given id not found.",
    );

    return property;
  }

  @Post("create")
  async create(@Body() payload: CreatePropertyDto) {
    const category = await PropertyCategory.findOneBy({
      id: payload.categoryId,
    });
    DoesNotExistException.ThrowIfNull(
      category,
      "Property category with given id not found.",
    );

    return Property.save(Property.create(payload));
  }

  @Patch("update/:id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UpdatePropertyDto,
  ) {
    const property = await Property.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      property,
      "Property with given id not found.",
    );

    if (payload.categoryId !== undefined) {
      const category = await PropertyCategory.findOneBy({
        id: payload.categoryId,
      });
      DoesNotExistException.ThrowIfNull(
        category,
        "Property category with given id not found.",
      );
    }

    Object.assign(property, payload);
    return Property.save(property);
  }

  @Delete("delete/:id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    const property = await Property.findOneBy({ id });
    DoesNotExistException.ThrowIfNull(
      property,
      "Property with given id not found.",
    );

    await property.remove();
    return { message: "Property deleted" };
  }
}
