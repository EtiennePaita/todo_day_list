import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadData, serializeData, STORAGE_KEY, type Task } from '../lib/storage';
import { makeTask } from '../test/makeTask';
import { App } from './App';

const store = (...tasks: Task[]) =>
  localStorage.setItem(STORAGE_KEY, serializeData({ tasks, categories: [] }));
const renderApp = () => render(<App loaded={loadData()} />);
const list = (name: string) => within(screen.getByRole('region', { name }));
const titleField = () => screen.getByRole('textbox', { name: 'Titre de la tâche' });
const openTask = async (title: string) => {
  await user.click(screen.getByRole('button', { name: new RegExp(`^Ouvrir ${title}`) }));
  return within(screen.getByRole('dialog', { name: `Tâche : ${title}` }));
};
const dateField = () => screen.getByLabelText('Date (facultative)');

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.setSystemTime(new Date(2026, 11, 30, 15, 0));
});

const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });

describe('App', () => {
  it('adds an undated task with the keyboard, keeps focus and saves it', async () => {
    renderApp();
    await user.type(titleField(), 'Acheter du pain{Enter}');
    expect(list('Sans date').getByText('Acheter du pain')).toBeInTheDocument();
    expect(titleField()).toHaveValue('');
    expect(titleField()).toHaveFocus();
    expect(loadData().data.tasks[0]?.title).toBe('Acheter du pain');
  });

  it('adds a dated task under its day', async () => {
    renderApp();
    await user.type(titleField(), 'Dentiste');
    fireEvent.change(dateField(), { target: { value: '2026-12-31' } });
    await user.click(screen.getByRole('button', { name: 'Ajouter la tâche' }));
    const tomorrow = list('Datées').getByRole('list', { name: /Demain/ });
    expect(within(tomorrow).getByText('Dentiste')).toBeInTheDocument();
  });

  it('keeps the chosen category from one added task to the next', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeData({ tasks: [], categories: [{ id: 'c1', name: 'Maison', color: 'sage' }] }),
    );
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Catégorie : Aucune' }));
    const choices = within(screen.getByRole('group', { name: 'Catégorie' }));
    expect(choices.getByRole('radio', { name: 'Aucune' })).toHaveFocus();
    expect(choices.queryByRole('textbox')).not.toBeInTheDocument();
    await user.click(choices.getByRole('radio', { name: 'Maison' }));
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    await user.type(titleField(), 'Un{Enter}');
    await user.type(titleField(), 'Deux{Enter}');
    expect(screen.getByRole('button', { name: 'Catégorie : Maison' })).toBeInTheDocument();
    expect(loadData().data.tasks.map((task) => task.categoryId)).toEqual(['c1', 'c1']);
  });

  it('forgets the chosen category once it is deleted', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeData({ tasks: [], categories: [{ id: 'c1', name: 'Maison', color: 'sage' }] }),
    );
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Catégorie : Aucune' }));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: 'Catégorie : Maison' })).toHaveFocus();
    expect(loadData().data.tasks).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Catégories' }));
    await user.click(screen.getByRole('button', { name: 'Supprimer Maison' }));
    expect(screen.getByRole('button', { name: 'Catégorie : Aucune' })).toBeInTheDocument();
    await user.type(titleField(), 'Un{Enter}');
    expect(loadData().data.tasks[0]?.categoryId).toBeNull();
  });

  it('closes the category choice with Escape or when leaving it', async () => {
    renderApp();
    const button = screen.getByRole('button', { name: 'Catégorie : Aucune' });
    await user.click(button);
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
    await user.click(button);
    await user.click(titleField());
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('explains an empty title and a past date', async () => {
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Ajouter la tâche' }));
    expect(titleField()).toHaveAccessibleDescription('Écrivez un titre pour cette tâche.');
    await user.type(titleField(), 'Passé');
    fireEvent.change(dateField(), { target: { value: '2026-12-01' } });
    await user.click(screen.getByRole('button', { name: 'Ajouter la tâche' }));
    expect(dateField()).toHaveAccessibleDescription('Choisissez aujourd’hui ou un jour à venir.');
    expect(loadData().data.tasks).toHaveLength(0);
  });

  it('completes and reopens a task, and moves focus to its neighbour', async () => {
    store(makeTask({ id: 'Un', position: 1 }), makeTask({ id: 'Deux', position: 2 }));
    renderApp();
    await user.click(screen.getByRole('checkbox', { name: 'Terminer Un' }));
    expect(screen.getByRole('checkbox', { name: 'Terminer Un' })).toBeChecked();
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: 'Terminer Deux' })).toHaveFocus(),
    );
    await user.click(screen.getByRole('checkbox', { name: 'Terminer Un' }));
    expect(screen.queryByText('Terminées')).not.toBeInTheDocument();
  });

  it('manages categories: create, refuse a duplicate, rename, recolour, delete', async () => {
    renderApp();
    await user.type(titleField(), 'Un{Enter}');
    const task = await openTask('Un');
    await user.type(task.getByRole('textbox', { name: 'Nouvelle catégorie' }), 'Maison{Enter}');
    await user.click(task.getByRole('button', { name: 'Fermer' }));
    await user.click(screen.getByRole('button', { name: 'Catégories' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Catégories' }));

    const newName = dialog.getByRole('textbox', { name: 'Nom de la nouvelle catégorie' });
    await user.type(newName, 'maison{Enter}');
    expect(newName).toHaveAccessibleDescription('Cette catégorie existe déjà.');

    const name = dialog.getByRole('textbox', { name: 'Nom de la catégorie Maison' });
    await user.clear(name);
    await user.type(name, 'Foyer{Enter}');
    await user.click(dialog.getByRole('button', { name: 'Couleur de Foyer : Sauge' }));
    await user.click(dialog.getByRole('radio', { name: 'Rose' }));
    expect(loadData().data.categories).toMatchObject([{ name: 'Foyer', color: 'rose' }]);

    await user.click(dialog.getByRole('button', { name: 'Supprimer Foyer' }));
    expect(dialog.getByRole('alert')).toHaveTextContent('Une tâche utilise cette catégorie');
    await user.click(dialog.getByRole('button', { name: 'Supprimer la catégorie' }));
    expect(loadData().data).toMatchObject({ categories: [], tasks: [{ categoryId: null }] });
  });

  describe('task dialog', () => {
    it('saves a title after a pause or on close, on one line', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await openTask('Un');
      const title = dialog.getByRole('textbox', { name: 'Titre de la tâche' });
      await user.type(title, ' deux ');
      act(() => vi.advanceTimersByTime(500));
      expect(loadData().data.tasks[0]?.title).toBe('Un deux');
      expect(title).toHaveValue('Un deux ');
      await user.paste('trois\nquatre');
      await user.click(dialog.getByRole('button', { name: 'Fermer' }));
      expect(loadData().data.tasks[0]?.title).toBe('Un deux trois quatre');
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /^Ouvrir Un deux/ })).toHaveFocus(),
      );
    });

    it('keeps the previous title when it is emptied', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await openTask('Un');
      const title = dialog.getByRole('textbox', { name: 'Titre de la tâche' });
      await user.clear(title);
      expect(title).toHaveAccessibleDescription(/l’ancien sera conservé/);
      await user.tab();
      expect(title).toHaveValue('Un');
    });

    it('moves the task when its date changes and refuses a past day', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await openTask('Un');
      const date = dialog.getByLabelText('Date (facultative)');
      fireEvent.change(date, { target: { value: '2027-03-30' } });
      expect(list('Datées').getByText('30 mars')).toBeInTheDocument();
      fireEvent.change(date, { target: { value: '2026-12-01' } });
      fireEvent.blur(date);
      expect(date).toHaveAccessibleDescription(/La date précédente est conservée/);
      expect(loadData().data.tasks[0]?.date).toBe('2027-03-30');
      await user.click(dialog.getByRole('button', { name: 'Retirer la date' }));
      expect(list('Sans date').getByText('Un')).toBeInTheDocument();
    });

    it('sets a priority, a new category and a note with a safe link', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await openTask('Un');
      await user.click(dialog.getByRole('radio', { name: 'Haute' }));
      await user.type(dialog.getByRole('textbox', { name: 'Nouvelle catégorie' }), 'Maison{Enter}');
      expect(dialog.getByRole('radio', { name: 'Maison' })).toBeChecked();
      await user.type(
        dialog.getByRole('textbox', { name: 'Note' }),
        'Voir https://exemple.fr. javascript:alert(1)',
      );
      const link = dialog.getByRole('link');
      expect(link).toHaveAttribute('href', 'https://exemple.fr');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await user.click(dialog.getByRole('button', { name: 'Fermer' }));
      expect(
        screen.getByRole('button', { name: 'Ouvrir Un Priorité haute Maison Avec une note' }),
      ).toBeInTheDocument();
      expect(loadData().data.tasks[0]?.note).toBe('Voir https://exemple.fr. javascript:alert(1)');
    });

    it('manages subtasks and keeps one typed but not confirmed', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await openTask('Un');
      const field = dialog.getByRole('textbox', { name: 'Nouvelle sous-tâche' });
      await user.type(field, 'Pain{Enter}Lait{Enter}Œufs{Enter}');
      expect(field).toHaveFocus();
      await user.click(dialog.getByRole('checkbox', { name: 'Terminer Lait' }));
      expect(dialog.getByRole('heading', { name: 'Sous-tâches : 1 sur 3' })).toBeInTheDocument();
      await user.click(dialog.getByRole('button', { name: 'Supprimer Pain' }));
      await waitFor(() =>
        expect(dialog.getByRole('checkbox', { name: 'Terminer Lait' })).toHaveFocus(),
      );
      await user.type(
        dialog.getByRole('textbox', { name: 'Titre de la sous-tâche Œufs' }),
        ' frais{Enter}',
      );
      await user.type(field, 'Beurre');
      await user.click(dialog.getByRole('button', { name: 'Fermer' }));
      expect(loadData().data.tasks[0]?.subtasks).toMatchObject([
        { title: 'Lait', done: true },
        { title: 'Œufs frais', done: false },
        { title: 'Beurre', done: false },
      ]);
      expect(
        screen.getByRole('button', { name: 'Ouvrir Un Sous-tâches : 1 sur 3' }),
      ).toBeInTheDocument();
    });

    it('deletes the task, which can be restored with its content', async () => {
      store(makeTask({ id: 'Un', note: 'Note' }));
      renderApp();
      const dialog = await openTask('Un');
      await user.click(dialog.getByRole('button', { name: 'Supprimer la tâche' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(loadData().data.tasks).toHaveLength(0);
      await user.click(screen.getByRole('button', { name: 'Annuler' }));
      expect(loadData().data.tasks[0]?.note).toBe('Note');
    });
  });

  describe('backup', () => {
    const file = (...tasks: Task[]) =>
      new File([serializeData({ tasks, categories: [] })], 'taches.json', {
        type: 'application/json',
      });
    const open = async () => {
      await user.click(screen.getByRole('button', { name: 'Sauvegarde' }));
      return within(screen.getByRole('dialog', { name: 'Sauvegarde' }));
    };

    it('exports a file that can be imported again', async () => {
      const blobs: Blob[] = [];
      URL.createObjectURL = (blob: Blob) => {
        blobs.push(blob);
        return 'blob:test';
      };
      URL.revokeObjectURL = () => undefined;
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await open();
      await user.click(dialog.getByRole('button', { name: 'Exporter les tâches' }));
      expect(dialog.getByRole('status')).toHaveTextContent('1 tâche dans le fichier exporté.');
      expect(blobs[0]?.size).toBe(localStorage.getItem(STORAGE_KEY)?.length);
    });

    it('imports straight away into an empty list', async () => {
      renderApp();
      const dialog = await open();
      await user.upload(dialog.getByLabelText('Importer un fichier'), file(makeTask({ id: 'Un' })));
      expect(await dialog.findByText('Import terminé : 1 tâche.')).toBeInTheDocument();
      expect(list('Sans date').getByText('Un')).toBeInTheDocument();
    });

    it.each([
      ['Ajouter ce qui manque', ['Un', 'Deux']],
      ['Tout remplacer', ['Deux']],
      ['Annuler', ['Un']],
    ])('asks before changing an existing list: %s', async (choice, expected) => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await open();
      await user.upload(
        dialog.getByLabelText('Importer un fichier'),
        file(makeTask({ id: 'Deux' })),
      );
      await user.click(await dialog.findByRole('button', { name: choice }));
      expect(loadData().data.tasks.map((task) => task.id)).toEqual(expected);
      expect(dialog.getByLabelText('Importer un fichier')).toHaveFocus();
    });

    it('refuses an unreadable file and keeps the list', async () => {
      store(makeTask({ id: 'Un' }));
      renderApp();
      const dialog = await open();
      await user.upload(
        dialog.getByLabelText('Importer un fichier'),
        new File(['{"a":1}'], 'autre.json', { type: 'application/json' }),
      );
      expect(await dialog.findByText(/ne contient pas de tâches lisibles/)).toBeInTheDocument();
      expect(loadData().data.tasks).toHaveLength(1);
    });
  });

  it('restores every recently deleted task, by button or Ctrl+Z', async () => {
    store(makeTask({ id: 'Un', position: 1 }), makeTask({ id: 'Deux', position: 2 }));
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Supprimer Un' }));
    await user.click(screen.getByRole('button', { name: 'Supprimer Deux' }));
    expect(screen.getByText('2 tâches supprimées')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Supprimer Un' }));
    await user.keyboard('{Control>}z{/Control}');
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('offers undo for at least 6 seconds, then stops', async () => {
    store(makeTask({ id: 'Un' }));
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer Un' }));
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeInTheDocument();
  });

  it('rolls tasks over on load and at midnight', () => {
    store(
      makeTask({ id: 'Retard', date: '2026-12-28' }),
      makeTask({ id: 'Prévue', date: '2026-12-30' }),
    );
    renderApp();
    expect(screen.getByText('Reportée du 28 déc.')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(9 * 3_600_000 + 1000));
    expect(screen.getByText('jeudi 31 décembre')).toBeInTheDocument();
    expect(screen.getByText('Reportée du 30 déc.')).toBeInTheDocument();
    expect(loadData().data.tasks.map((task) => task.date)).toEqual(['2026-12-31', '2026-12-31']);
  });

  it('follows changes made in another tab', () => {
    renderApp();
    const newValue = serializeData({ tasks: [makeTask({ id: 'Ailleurs' })], categories: [] });
    act(
      () => void window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue })),
    );
    expect(list('Sans date').getByText('Ailleurs')).toBeInTheDocument();
  });

  it('warns when data is unreadable or cannot be saved', async () => {
    localStorage.setItem(STORAGE_KEY, '{oops');
    renderApp();
    expect(screen.getByRole('alert')).toHaveTextContent('illisibles');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await user.type(titleField(), 'Un{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('ne sont pas enregistrées');
  });
});
