import { PropertyCategory } from "@/features/common/entities/property-category.entity";
import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("properties")
export class Property extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "categoryId" })
  categoryId: number;

  @ManyToOne(() => PropertyCategory, (category) => category.properties)
  @JoinColumn({ name: "categoryId" })
  category: PropertyCategory;

  @Column({ length: 64 })
  value: string;

  @Column({ type: "text", nullable: true })
  description?: string | null;

  @Column({ default: 1 })
  position: number;
}
