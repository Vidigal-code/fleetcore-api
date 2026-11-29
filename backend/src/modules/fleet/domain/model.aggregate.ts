import { randomUUID } from 'node:crypto';

export interface ModelProps {
  id: string;
  name: string;
  brandId: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreateModelProps {
  name: string;
  brandId: string | null;
  createdBy: string;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Model {
  private constructor(private readonly props: ModelProps) {}

  static create(props: CreateModelProps): Model {
    const now = props.createdAt ?? new Date();
    return new Model({
      id: props.id ?? randomUUID(),
      name: props.name,
      brandId: props.brandId,
      createdAt: now,
      updatedAt: props.updatedAt ?? now,
      createdBy: props.createdBy,
    });
  }

  static restore(props: ModelProps): Model {
    return new Model(props);
  }

  rename(name: string): void {
    this.props.name = name;
    this.touch();
  }

  assignBrand(brandId: string | null): void {
    this.props.brandId = brandId;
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

  get brandId(): string | null {
    return this.props.brandId;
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

  toJSON(): ModelProps {
    return {
      id: this.id,
      name: this.name,
      brandId: this.brandId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      createdBy: this.createdBy,
    };
  }
}
