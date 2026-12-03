import { Language } from "@/features/common/entities/language.entity";
import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import {
  BaseEntity,
  Column,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("parts_of_speech")
@Index("UQ_parts_of_speech_language_title", ["languageId", "title"], {
  unique: true,
})
export class PartOfSpeech extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "language_id" })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.partsOfSpeech)
  @JoinColumn({ name: "language_id" })
  language: Language;

  @Column({ length: 64 })
  title: string;

  @Column({ name: "short_title", length: 16, nullable: true })
  shortTitle?: string | null;

  @Column({ type: "text", nullable: true })
  description?: string | null;

  @Column({ default: 1 })
  position: number;

  @ManyToMany(() => PropertyCategory, (category) => category.partsOfSpeech)
  @JoinTable({
    name: "pos_property_categories",
    joinColumn: { name: "part_of_speech_id", referencedColumnName: "id" },
    inverseJoinColumn: {
      name: "property_category_id",
      referencedColumnName: "id",
    },
  })
  propertyCategories: PropertyCategory[];
}
