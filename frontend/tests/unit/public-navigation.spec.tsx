import { render, screen } from '@testing-library/react';

import { HomeHero } from '@/widgets/home/ui/home-hero';
import { HomeCta } from '@/widgets/home/ui/home-cta';

describe('public access', () => {
  it('offers sign in without advertising public administrator registration', () => {
    render(<><HomeHero /><HomeCta /></>);

    expect(screen.queryAllByRole('link', { name: /Criar conta/i })).toHaveLength(0);
    expect(screen.getAllByRole('link', { name: /Acessar painel/i })[0]).toHaveAttribute('href', '/login');
  });
});
