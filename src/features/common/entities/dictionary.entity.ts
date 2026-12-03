import { Language } from "@/features/common/entities/language.entity";
import { Word } from "@/features/common/entities/word.entity";
import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("dictionaries")
export class Dictionary extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 128 })
  title: string;

  @Column({ type: "varchar", nullable: true })
  description?: string | null;

  @Column({ name: "source_language_id" })
  sourceLanguageId: number;

  @ManyToOne(() => Language)
  @JoinColumn({ name: "source_language_id" })
  sourceLanguage: Language;

  @Column({ name: "target_language_id" })
  targetLanguageId: number;

  @ManyToOne(() => Language)
  @JoinColumn({ name: "target_language_id" })
  targetLanguage: Language;

  @Column({ name: "word_count", default: 0 })
  wordCount: number;

  @Column({ name: "is_active", default: false })
  isActive: boolean;

  @OneToMany(() => Word, (word) => word.dictionary)
  words: Word[];
}
