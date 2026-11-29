import { createPathMatcher } from '@/widgets/layout/navigation-helpers';

describe('createPathMatcher', () => {
  it.each([
    ['/vehicles/', '/vehicles#details', true],
    ['/vehicles', '/vehicles///', true],
    ['/', '///', true],
    ['', '/', true],
    ['/vehicles', '/models', false],
    ['/vehicles', '#details', false],
    ['/vehicles', '', false],
    ['/vehicles', '/vehicles?year=2024', false],
  ])('matches %s against %s as %s', (pathname, href, expected) => {
    expect(createPathMatcher(pathname)(href)).toBe(expected);
  });

  it('handles long non-trailing slash sequences without altering the path', () => {
    const pathname = `/${'/'.repeat(10000)}vehicles`;
    expect(createPathMatcher(pathname)('/vehicles')).toBe(false);
  });
});
