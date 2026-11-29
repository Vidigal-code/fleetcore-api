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

  it('escapes HTML and trims strings', () => {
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

    expect(sanitized.name).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(sanitized.nested.value).toBe("O'Reilly &amp; Associates");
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
