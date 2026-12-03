import { Meaning } from "@/features/common/entities/meaning.entity";
import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("examples")
export class Example extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "meaning_id" })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.examples)
  @JoinColumn({ name: "meaning_id" })
  meaning: Meaning;

  @Column({ type: "text" })
  value: string;

  @Column({ type: "varchar" })
  usage: string;
}
