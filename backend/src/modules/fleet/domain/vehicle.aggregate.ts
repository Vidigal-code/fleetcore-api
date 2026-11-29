import { randomUUID } from 'node:crypto';

export interface VehicleProps {
  id: string;
  licensePlate: string;
  chassis: string;
  renavam: string;
  year: number;
  modelId: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreateVehicleProps {
  licensePlate: string;
  chassis: string;
  renavam: string;
  year: number;
  modelId: string;
  createdBy: string;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Vehicle {
  private constructor(private readonly props: VehicleProps) {}

  static create(props: CreateVehicleProps): Vehicle {
    const now = props.createdAt ?? new Date();
    return new Vehicle({
      id: props.id ?? randomUUID(),
      licensePlate: props.licensePlate,
      chassis: props.chassis,
      renavam: props.renavam,
      year: props.year,
      modelId: props.modelId,
      createdAt: now,
      updatedAt: props.updatedAt ?? now,
      createdBy: props.createdBy,
    });
  }

  static restore(props: VehicleProps): Vehicle {
    return new Vehicle(props);
  }

  update(
    details: Partial<Omit<CreateVehicleProps, 'modelId' | 'createdBy'>>,
  ): void {
    this.props.licensePlate = details.licensePlate ?? this.props.licensePlate;
    this.props.chassis = details.chassis ?? this.props.chassis;
    this.props.renavam = details.renavam ?? this.props.renavam;
    this.props.year = details.year ?? this.props.year;
    this.touch();
  }

  changeModel(modelId: string): void {
    this.props.modelId = modelId;
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }

  get id(): string {
    return this.props.id;
  }

  get licensePlate(): string {
    return this.props.licensePlate;
  }

  get chassis(): string {
    return this.props.chassis;
  }

  get renavam(): string {
    return this.props.renavam;
  }

  get year(): number {
    return this.props.year;
  }

  get modelId(): string {
    return this.props.modelId;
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

  toJSON(): VehicleProps {
    return {
      id: this.id,
      licensePlate: this.licensePlate,
      chassis: this.chassis,
      renavam: this.renavam,
      year: this.year,
      modelId: this.modelId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      createdBy: this.createdBy,
    };
  }
}
