import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GuideBienvenue } from '@/components/layout/GuideBienvenue';
import { useAuthStore } from '@/stores/auth-store';
import { useGuideStore } from '@/stores/guide-store';

// The tour navigates between screens: it needs a router.
const avecRouteur = { wrapper: MemoryRouter };

const user = { id: 'u1', telephone: '0197000000', nom: 'Awa Sagbo', role: 'client' };

describe('GuideBienvenue', () => {
  beforeEach(() => {
    localStorage.clear();
    useGuideStore.setState({ ouvert: false });
    useAuthStore.setState({ token: null, user: null });
  });
  afterEach(() => {
    act(() => useAuthStore.setState({ token: null, user: null }));
  });

  it('stays hidden while nobody is signed in', () => {
    render(<GuideBienvenue />, avecRouteur);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens on first sign-in and walks through the steps', async () => {
    useAuthStore.setState({ token: 't', user });
    render(<GuideBienvenue />, avecRouteur);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Bienvenue, Awa !')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    expect(screen.getByText(/Étape 2 sur/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Précédent' }));
    expect(screen.getByText(/Étape 1 sur/)).toBeInTheDocument();
  });

  it('is not shown again to the same account once skipped', async () => {
    useAuthStore.setState({ token: 't', user });
    const { unmount } = render(<GuideBienvenue />, avecRouteur);
    await userEvent.click(screen.getByRole('button', { name: 'Passer' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();

    render(<GuideBienvenue />, avecRouteur);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('still opens for another account on the same phone', async () => {
    useAuthStore.setState({ token: 't', user });
    render(<GuideBienvenue />, avecRouteur);
    await userEvent.click(screen.getByRole('button', { name: 'Passer' }));

    act(() => useAuthStore.setState({ token: 't2', user: { ...user, id: 'u2', nom: 'Koffi' } }));
    expect(screen.getByText('Bienvenue, Koffi !')).toBeInTheDocument();
  });

  it('points an arrow at the element to tap when it is on screen', async () => {
    const cible = document.createElement('button');
    cible.dataset.guide = 'quartier';
    cible.getBoundingClientRect = () => new DOMRect(20, 60, 200, 40);
    cible.scrollIntoView = () => {}; // not implemented by jsdom
    document.body.appendChild(cible);
    try {
      useAuthStore.setState({ token: 't', user });
      render(<GuideBienvenue />, avecRouteur);
      await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));
      expect(await screen.findByText('Touchez ici pour choisir votre quartier')).toBeInTheDocument();
      // The spotlight frames the element (8 px around it).
      await waitFor(() => {
        const trou = document.querySelector<HTMLElement>('[style*="width: 216px"]');
        expect(trou).not.toBeNull();
      });
    } finally {
      cible.remove();
    }
  });
});
