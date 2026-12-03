import { CefrLevel } from "@/core/enums/cefr-level.enum";
import { Example } from "@/features/common/entities/example.entity";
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

@Entity("meanings")
export class Meaning extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "word_id" })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.meanings)
  @JoinColumn({ name: "word_id" })
  word: Word;

  @Column({ name: "short_value", length: 128, nullable: true })
  shortValue?: string | null;

  @Column({ type: "varchar" })
  value: string;

  @Column({ name: "normalized_value", type: "varchar", nullable: true })
  normalizedValue?: string | null;

  @Column({ type: "text", nullable: true })
  notes?: string | null;

  @Column({
    name: "cefr_level",
    type: "enum",
    enum: CefrLevel,
    enumName: "cefrLevel",
    nullable: true,
  })
  cefrLevel?: CefrLevel | null;

  @Column({ default: 1 })
  position: number;

  @OneToMany(() => Example, (example) => example.meaning)
  examples: Example[];
}
