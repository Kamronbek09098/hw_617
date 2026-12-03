import {
  BaseEntity,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";

@Entity("languages")
export class Language extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 64, unique: true })
  title: string;

  @Column({ name: "native_title", length: 64, unique: true })
  nativeTitle: string;

  @Column({ name: "short_code", length: 8, unique: true })
  shortCode: string;

  @Column({ name: "is_rtl", default: false })
  isRtl: boolean;

  @OneToMany(() => PartOfSpeech, (partOfSpeech) => partOfSpeech.language)
  partsOfSpeech: PartOfSpeech[];

  @OneToMany(() => PropertyCategory, (category) => category.language)
  propertyCategories: PropertyCategory[];
}
