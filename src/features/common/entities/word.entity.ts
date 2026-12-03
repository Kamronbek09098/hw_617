import { Dictionary } from "@/features/common/entities/dictionary.entity";
import { PartOfSpeech } from "@/features/common/entities/part-of-speech.entity";
import { Meaning } from "@/features/common/entities/meaning.entity";
import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("words")
export class Word extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "dictionary_id" })
  dictionaryId: number;

  @ManyToOne(() => Dictionary, (dictionary) => dictionary.words)
  @JoinColumn({ name: "dictionary_id" })
  dictionary: Dictionary;

  @Column({ name: "part_of_speech_id" })
  partOfSpeechId: number;

  @ManyToOne(() => PartOfSpeech)
  @JoinColumn({ name: "part_of_speech_id" })
  partOfSpeech: PartOfSpeech;

  @Column({ length: 128 })
  value: string;

  @Column({ name: "normalized_value", length: 128 })
  normalizedValue: string;

  @OneToMany(() => Meaning, (meaning) => meaning.word)
  meanings: Meaning[];
}
