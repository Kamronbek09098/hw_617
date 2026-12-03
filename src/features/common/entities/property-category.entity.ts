import { Language } from "@/features/common/entities/language.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { Property } from "@/features/common/entities/property.entity";
import {
  BaseEntity,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("property_categories")
@Index("UQ_property_categories_language_title", ["languageId", "title"], {
  unique: true,
})
export class PropertyCategory extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "language_id" })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.propertyCategories)
  @JoinColumn({ name: "language_id" })
  language: Language;

  @Column({ length: 64 })
  title: string;

  @Column({ type: "text", nullable: true })
  description?: string | null;

  @Column({ name: "is_mutually_exclusive", default: false })
  isMutuallyExclusive: boolean;

  @Column({ default: 1 })
  position: number;

  @ManyToMany(
    () => PartOfSpeech,
    (partOfSpeech) => partOfSpeech.propertyCategories,
  )
  partsOfSpeech: PartOfSpeech[];

  @OneToMany(() => Property, (property) => property.category)
  properties: Property[];
}
