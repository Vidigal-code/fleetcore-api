import { randomUUID } from 'node:crypto';

export interface BrandProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreateBrandProps {
  name: string;
  createdBy: string;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Brand {
  private constructor(private readonly props: BrandProps) {}

  static create(props: CreateBrandProps): Brand {
    const now = props.createdAt ?? new Date();
    return new Brand({
      id: props.id ?? randomUUID(),
      name: props.name,
      createdAt: now,
      updatedAt: props.updatedAt ?? now,
      createdBy: props.createdBy,
    });
  }

  static restore(props: BrandProps): Brand {
    return new Brand(props);
  }

  rename(name: string): void {
    this.props.name = name;
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  toJSON(): BrandProps {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      createdBy: this.createdBy,
    };
  }
}
