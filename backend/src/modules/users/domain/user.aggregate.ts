import { randomUUID } from 'node:crypto';

import { UserRole } from './user-role.enum';

export interface UserProps {
  id: string;
  nickname: string;
  name: string;
  email: string;
  passwordHash: string;
  roles: UserRole[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CreateUserProps {
  nickname: string;
  name: string;
  email: string;
  passwordHash: string;
  roles: UserRole[];
  createdBy: string;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(props: CreateUserProps): User {
    const now = props.createdAt ?? new Date();
    return new User({
      id: props.id ?? randomUUID(),
      nickname: props.nickname,
      name: props.name,
      email: props.email,
      passwordHash: props.passwordHash,
      roles: props.roles,
      createdAt: now,
      updatedAt: props.updatedAt ?? now,
      createdBy: props.createdBy,
    });
  }

  static restore(props: UserProps): User {
    return new User(props);
  }

  updatePassword(hash: string): void {
    this.props.passwordHash = hash;
    this.touch();
  }

  updateProfile(name: string, nickname: string, email: string): void {
    this.props.name = name;
    this.props.nickname = nickname;
    this.props.email = email;
    this.touch();
  }

  updateRoles(roles: UserRole[]): void {
    this.props.roles = roles;
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }

  get id(): string {
    return this.props.id;
  }

  get nickname(): string {
    return this.props.nickname;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get roles(): UserRole[] {
    return this.props.roles;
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

  toJSON(): Omit<UserProps, 'passwordHash'> {
    return {
      id: this.id,
      nickname: this.nickname,
      name: this.name,
      email: this.email,
      roles: this.roles,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      createdBy: this.createdBy,
    };
  }
}
