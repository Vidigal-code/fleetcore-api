import { SanitizeInputPipe } from '../../../src/apps/api/security/sanitize.pipe';

describe('SanitizeInputPipe', () => {
  const pipe = new SanitizeInputPipe();

  it('keeps untrusted keys as own properties without changing the prototype', () => {
    const payload: unknown = JSON.parse('{"__proto__":{"admin":true}}');

    const sanitized = pipe.transform(payload) as Record<string, unknown>;

    expect(Object.getPrototypeOf(sanitized)).toBe(Object.prototype);
    expect(Object.hasOwn(sanitized, '__proto__')).toBe(true);
    expect(sanitized).not.toHaveProperty('admin');
  });

  it('trims text without encoding HTML entities into stored data', () => {
    const payload = {
      name: '  <script>alert(1)</script>  ',
      nested: {
        value: "O'Reilly & Associates",
      },
    };

    const sanitized = pipe.transform(payload) as {
      name: string;
      nested: { value: string };
    };

    expect(sanitized.name).toBe('<script>alert(1)</script>');
    expect(sanitized.nested.value).toBe("O'Reilly & Associates");
    expect(pipe.transform(sanitized)).toEqual(sanitized);
  });

  it('preserves credential bytes for login, registration and password changes', () => {
    const credentials = {
      password: '  Secret&Value123!  ',
      oldPassword: 'Old<Secret>123!',
      newPassword: '  New&Secret123!  ',
    };

    expect(pipe.transform(credentials)).toEqual(credentials);
  });

  it('removes forbidden controls while preserving Unicode and line breaks', () => {
    const sanitized = pipe.transform([
      '  Frota\u0000\t\u000b\u000c\u000e\u001f\u007f\n\r\ud83d\ude9a  ',
      null,
      2026,
      false,
    ]);

    expect(sanitized).toEqual(['Frota\n\r\ud83d\ude9a', null, 2026, false]);
  });
});
