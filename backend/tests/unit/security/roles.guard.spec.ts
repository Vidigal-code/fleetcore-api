import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';

import { Roles } from '../../../src/modules/auth/decorators/roles.decorator';
import { RolesGuard } from '../../../src/modules/auth/guards/roles.guard';
import { UserRole } from '../../../src/modules/users/domain/user-role.enum';

@Roles(UserRole.Admin)
class AdminEndpoint {}

@Roles()
class UnrestrictedEndpoint {}

class UndecoratedEndpoint {}

const routeHandler = (): string => 'ok';

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it.each([UndecoratedEndpoint, UnrestrictedEndpoint])(
    'allows routes without required roles',
    (endpoint) => {
      const context = new ExecutionContextHost([{}], endpoint, routeHandler);

      expect(guard.canActivate(context)).toBe(true);
    },
  );

  it.each([undefined, {}])('rejects a missing role context', (user) => {
    const context = new ExecutionContextHost(
      [{ user }],
      AdminEndpoint,
      routeHandler,
    );

    expect(() => guard.canActivate(context)).toThrow(
      new ForbiddenException('Missing RBAC context'),
    );
  });

  it('rejects a user without the required role', () => {
    const context = new ExecutionContextHost(
      [{ user: { roles: [] } }],
      AdminEndpoint,
      routeHandler,
    );

    expect(() => guard.canActivate(context)).toThrow(
      new ForbiddenException('Insufficient permissions'),
    );
  });

  it('allows an administrator to access an admin route', () => {
    const context = new ExecutionContextHost(
      [{ user: { roles: [UserRole.Admin] } }],
      AdminEndpoint,
      routeHandler,
    );

    expect(guard.canActivate(context)).toBe(true);
  });
});
