import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import WrappedView from '../index';
import photoPlaceholder from '../assets/images/photo-placeholder.svg';
import { sampleDeck } from '../data/sampleDeck';
import { stubMeasuredResizeObserver } from './measuredResizeObserver';
import { FAKE_JPEG, imageFile, stubPhotoPipeline } from './photoPipelineStub';

// Whole-page tests: each renders every card at full size, which takes well
// over vitest's 5s default when the workspace suites run in parallel (CI).
vi.setConfig({ testTimeout: 20_000 });

stubMeasuredResizeObserver();

const renderView = () =>
  render(
    <HelmetProvider>
      <WrappedView />
    </HelmetProvider>,
  );

const STORAGE_KEY = 'cl_wrapped_deck';

// Every card region but the fixed promo card at the end.
const deckCards = () =>
  screen
    .getAllByRole('region')
    .filter(
      (region) =>
        region.classList.contains('card') &&
        !region.classList.contains('promo'),
    );

const cardKickers = () =>
  deckCards().map((card) => card.querySelector('.kicker')?.textContent);

// The listitem role sits on the drag handle; state classes are on its wrapper.
const cardItem = (kicker: string) =>
  screen
    .getAllByRole('listitem')
    .find((item) => item.querySelector('.kicker')?.textContent === kicker)
    ?.closest('.sortable-card') as HTMLElement;

const removeCard = async (kicker: string, answer: string) => {
  await userEvent.click(
    screen.getByRole('button', { name: `Remove ${kicker} card` }),
  );
  await userEvent.click(screen.getByRole('button', { name: answer }));
};

describe('WrappedView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the title, subtitle and both hints', () => {
    renderView();

    expect(
      screen.getByRole('heading', { name: 'Make Your Own Wrapped' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Your year wrap with your style'),
    ).toBeInTheDocument();
    expect(screen.getByText('Click on the cards to edit')).toBeInTheDocument();
    expect(screen.getByText('Drag cards to reorder')).toHaveClass(
      'wrapped-hint',
      'is-alt',
    );
  });

  it('renders every sample card as a story by default', () => {
    renderView();

    const cards = deckCards();
    expect(cards).toHaveLength(sampleDeck.cards.length);
    cards.forEach((card) => expect(card).toHaveClass('story'));
    expect(screen.getByText('12 / 12')).toBeInTheDocument();
  });

  it('switches every card to slides', async () => {
    renderView();

    await userEvent.click(screen.getByRole('button', { name: 'Slide' }));

    deckCards().forEach((card) => expect(card).toHaveClass('slide'));
  });

  it('gives every card a remove button', () => {
    renderView();

    expect(
      screen.getAllByRole('button', { name: /^Remove .* card$/ }),
    ).toHaveLength(sampleDeck.cards.length);
  });

  it('keeps the card when the answer is "Nah, Keep it!"', async () => {
    renderView();

    await removeCard('Top countries', 'Nah, Keep it!');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(cardItem('Top countries')).not.toHaveClass('is-disabled');
  });

  it('disables the card in place on "Nope, remove it"', async () => {
    renderView();

    await removeCard('Top countries', 'Nope, remove it');

    expect(cardKickers()).toContain('Top countries');
    expect(cardItem('Top countries')).toHaveClass('is-disabled');
    expect(screen.getByText('12 / 12')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Restore Top countries card' }),
    ).toBeInTheDocument();
  });

  it('restores a disabled card with its play button, no questions asked', async () => {
    renderView();
    await removeCard('Top countries', 'Nope, remove it');

    await userEvent.click(
      screen.getByRole('button', { name: 'Restore Top countries card' }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(cardItem('Top countries')).not.toHaveClass('is-disabled');
  });

  it('keeps a disabled card in both formats and across visits', async () => {
    const { unmount } = renderView();
    await removeCard('Top countries', 'Nope, remove it');
    unmount();

    renderView();
    expect(cardItem('Top countries')).toHaveClass('is-disabled');

    await userEvent.click(screen.getByRole('button', { name: 'Slide' }));
    expect(cardItem('Top countries')).toHaveClass('is-disabled');
  });

  it('shows cards in the saved order', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        order: ['top-countries', 'jobs-applied'],
        disabled: [],
      }),
    );
    renderView();

    expect(cardKickers().slice(0, 2)).toEqual([
      'Top countries',
      'Jobs applied',
    ]);
  });

  it('leaves everything as is when reset gets a "Nope"', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ order: ['top-countries'], disabled: ['jobs-applied'] }),
    );
    renderView();

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    expect(
      screen.getByRole('dialog', { name: 'Back to basic?' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Nope' }));

    expect(cardKickers()[0]).toBe('Top countries');
    expect(cardItem('Jobs applied')).toHaveClass('is-disabled');
  });

  it('restores the default order and every card on "Yup"', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ order: ['top-countries'], disabled: ['jobs-applied'] }),
    );
    renderView();

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));

    expect(cardKickers()).toEqual(sampleDeck.cards.map((card) => card.kicker));
    expect(document.querySelector('.is-disabled')).toBeNull();
  });
});

describe('WrappedView card spotlight', () => {
  beforeEach(() => {
    localStorage.clear();
    // A returning user: the name has already been asked for.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ authorName: 'Ada' }));
  });

  const handleFor = (kicker: string) =>
    screen
      .getAllByRole('listitem')
      .find(
        (item) => item.querySelector('.kicker')?.textContent === kicker,
      ) as HTMLElement;

  const spotlight = () => screen.getByRole('dialog', { name: /card$/ });

  it('opens the clicked card on its own', async () => {
    renderView();

    await userEvent.click(handleFor('Top countries'));

    expect(spotlight()).toHaveAccessibleName('Top countries card');
    expect(within(spotlight()).getByText('10 / 12')).toBeInTheDocument();
  });

  it('opens a card with Enter', async () => {
    renderView();
    handleFor('Top countries').focus();

    await userEvent.keyboard('{Enter}');

    expect(spotlight()).toHaveAccessibleName('Top countries card');
  });

  it('switches the spotlight and the list together', async () => {
    renderView();
    await userEvent.click(handleFor('Top countries'));

    await userEvent.click(
      within(spotlight()).getByRole('button', { name: 'Slide' }),
    );

    expect(within(spotlight()).getByRole('region')).toHaveClass('slide');
    await userEvent.keyboard('{Escape}');
    deckCards().forEach((card) => expect(card).toHaveClass('slide'));
  });

  it('shows carets only on the opened card, never in the list', async () => {
    renderView();
    expect(document.querySelector('.text-caret')).toBeNull();

    await userEvent.click(handleFor('Top countries'));

    expect(spotlight().querySelectorAll('.text-caret').length).toBeGreaterThan(
      0,
    );
    expect(document.querySelector('.wrapped-gallery .text-caret')).toBeNull();
  });

  it('goes back to the list when clicked outside the card', async () => {
    renderView();
    await userEvent.click(handleFor('Top countries'));

    await userEvent.click(
      document.querySelector('.spotlight-backdrop') as HTMLElement,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deckCards()).toHaveLength(sampleDeck.cards.length);
  });

  it('does not open a card from its remove button', async () => {
    renderView();

    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Top countries card' }),
    );

    expect(
      screen.getByRole('dialog', { name: "You don't want this card?" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /card$/ })).toBeNull();
  });

  const typeInto = (selector: string, value: string) => {
    const field = spotlight().querySelector(
      `${selector} .editable-field`,
    ) as HTMLElement;
    field.focus();
    field.textContent = value;
    fireEvent.input(field);
    fireEvent.blur(field);
  };

  const storedTexts = () =>
    JSON.parse(localStorage.getItem('cl_wrapped_texts') ?? 'null');

  it('saves an edited text to its card and keeps it after a reload', async () => {
    const { unmount } = renderView();
    await userEvent.click(handleFor('Top countries'));

    typeInto('.kicker', 'Countries I tried');
    await userEvent.keyboard('{Escape}');

    expect(storedTexts().cards['top-countries'].kicker).toBe(
      'Countries I tried',
    );
    expect(cardKickers()).toContain('Countries I tried');

    unmount();
    renderView();
    expect(cardKickers()).toContain('Countries I tried');
  });

  it('changes deck-wide texts on every card', async () => {
    renderView();
    await userEvent.click(handleFor('Top countries'));

    typeInto('.topbar > span:first-child', 'My Hunt');
    await userEvent.keyboard('{Escape}');

    const titles = deckCards().map(
      (card) => card.querySelector('.topbar')?.firstElementChild?.textContent,
    );
    expect(new Set(titles)).toEqual(new Set(['My Hunt']));
    expect(storedTexts().deck.title).toBe('My Hunt');
  });

  it('renames the user everywhere from a card footer, ignoring an empty name', async () => {
    renderView();
    await userEvent.click(handleFor('Top countries'));

    typeInto('.footer > span:first-child', 'Grace');
    typeInto('.footer > span:first-child', '   ');
    await userEvent.keyboard('{Escape}');

    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').authorName,
    ).toBe('Grace');
    expect(
      document.querySelector('.wrapped-gallery .contact .role'),
    ).toHaveTextContent('Grace');
  });

  it('ends the gallery with the promo card, which has no remove button', () => {
    renderView();

    const items = screen.getAllByRole('listitem');
    const promo = within(items.at(-1) as HTMLElement).getByRole('region', {
      name: 'Make your own wrapped card, story size',
    });
    expect(
      within(promo).getByRole('img', {
        name: 'QR code for Make your own wrapped',
      }),
    ).toBeInTheDocument();
    expect(
      within(items.at(-1) as HTMLElement).queryByRole('button'),
    ).not.toBeInTheDocument();
  });

  it('puts the watermark on every card but the promo card', () => {
    renderView();

    deckCards().forEach((card) =>
      expect(
        within(card).getByText('Make your own: www.careercovered.com/wrapped'),
      ).toBeInTheDocument(),
    );
    expect(
      document.querySelector('.card.promo .watermark'),
    ).not.toBeInTheDocument();
  });

  it('opens share and download from the top and from the end of the list', async () => {
    renderView();
    const [topShare, bottomShare] = screen.getAllByRole('button', {
      name: 'Share',
    });
    expect(bottomShare.closest('.wrapped-cta')).not.toBeNull();

    await userEvent.click(topShare);
    expect(
      screen.getByRole('dialog', { name: 'Share your wrapped' }),
    ).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    await userEvent.click(
      screen.getAllByRole('button', { name: 'Download' })[1],
    );
    expect(
      screen.getByRole('dialog', { name: 'Download all your cards' }),
    ).toBeInTheDocument();
  });

  it('exports only the cards that are not removed, plus the promo card', async () => {
    renderView();
    await removeCard('Top countries', 'Nope, remove it');

    await userEvent.click(screen.getAllByRole('button', { name: 'Share' })[0]);

    const stories = document.querySelectorAll(
      '.export-stage [data-format="story"] > .card',
    );
    expect(stories).toHaveLength(sampleDeck.cards.length);
    expect(stories[stories.length - 1]).toHaveClass('promo');
  });

  it('switches and remembers the theme', async () => {
    const { unmount } = renderView();

    await userEvent.click(
      screen.getByRole('radio', { name: 'LinkedIn theme' }),
    );

    expect(document.querySelector('.wrapped-root')).toHaveAttribute(
      'data-theme',
      'linkedin',
    );
    unmount();
    renderView();
    expect(
      screen.getByRole('radio', { name: 'LinkedIn theme' }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('themes the dialogs portaled outside the page', async () => {
    renderView();
    await userEvent.click(
      screen.getByRole('radio', { name: 'Riso print theme' }),
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Top countries card' }),
    );

    expect(
      screen
        .getByRole('dialog', { name: "You don't want this card?" })
        .closest('.wrapped-portal'),
    ).toHaveAttribute('data-theme', 'riso');
  });

  it('goes back to the classic theme on Reset Everything', async () => {
    renderView();
    await userEvent.click(
      screen.getByRole('radio', { name: 'LinkedIn theme' }),
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));

    expect(document.querySelector('.wrapped-root')).toHaveAttribute(
      'data-theme',
      'classic',
    );
  });

  it('brings back the default texts on Reset Everything', async () => {
    renderView();
    await userEvent.click(handleFor('Top countries'));
    typeInto('.kicker', 'Countries I tried');
    await userEvent.keyboard('{Escape}');

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));

    expect(cardKickers()).toEqual(sampleDeck.cards.map((card) => card.kicker));
    expect(storedTexts().cards['top-countries'].kicker).toBe('Top countries');
  });

  const galleryCard = (kicker: string) =>
    handleFor(kicker).querySelector('.card') as HTMLElement;

  it('picks the busiest month from a wheel and makes it the highest bar', async () => {
    renderView();
    await userEvent.click(handleFor('Busiest month'));

    await userEvent.click(
      within(spotlight()).getByRole('button', {
        name: /^Busiest month: October/,
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'March' }));

    expect(
      screen.queryByRole('dialog', { name: 'Pick your month' }),
    ).toBeNull();
    expect(spotlight().querySelector('.hero')).toHaveTextContent('March');
    const bars = [...galleryCard('Busiest month').querySelectorAll('.bars .b')];
    expect(bars.map((bar) => bar.classList.contains('on'))).toEqual(
      bars.map((_, index) => index === 2),
    );
    expect(
      JSON.parse(localStorage.getItem('cl_wrapped_months') ?? '{}')[
        'busiest-month'
      ].month,
    ).toBe(2);
    expect(storedTexts().cards['busiest-month'].hero).toBe('March');
  });

  it('closes only the month picker on Escape, keeping the card open', async () => {
    renderView();
    await userEvent.click(handleFor('Busiest month'));
    await userEvent.click(
      within(spotlight()).getByRole('button', { name: /^Busiest month/ }),
    );

    await userEvent.keyboard('{Escape}');

    expect(
      screen.queryByRole('dialog', { name: 'Pick your month' }),
    ).toBeNull();
    expect(spotlight()).toHaveAccessibleName('Busiest month card');
  });

  it('edits the contact links in a popup and hides an emptied one', async () => {
    renderView();
    await userEvent.click(handleFor(sampleDeck.cards.at(-1)?.kicker ?? ''));

    await userEvent.click(
      within(spotlight()).getByRole('button', {
        name: /^Edit links \(LinkedIn/,
      }),
    );
    await userEvent.clear(screen.getByLabelText('LinkedIn'));
    await userEvent.clear(screen.getByLabelText('Website'));
    await userEvent.type(screen.getByLabelText('Website'), 'ada.dev');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      within(spotlight()).getByRole('button', {
        name: 'Edit links (LinkedIn: empty)',
      }),
    ).toHaveClass('is-empty');
    await userEvent.keyboard('{Escape}');

    const contact = document.querySelector(
      '.wrapped-gallery .contact',
    ) as HTMLElement;
    expect(within(contact).queryByText('LinkedIn')).toBeNull();
    expect(within(contact).getByText('ada.dev')).toBeInTheDocument();
    expect(
      within(contact).getByRole('img', { name: 'QR code for Website' }),
    ).toBeInTheDocument();
    expect(storedTexts().cards.contact).toMatchObject({
      'links.0.url': '',
      'links.1.url': 'ada.dev',
    });
  });

  it('shows a placeholder photo on the contact card', () => {
    renderView();

    const photo = document.querySelector('.wrapped-gallery .contact .photo');
    expect(photo).toHaveAttribute('src', photoPlaceholder);
  });

  const contactPhoto = () =>
    document.querySelector('.wrapped-gallery .contact .photo');

  it('uploads, keeps, and removes a contact photo', async () => {
    stubPhotoPipeline();
    const { unmount } = renderView();
    await userEvent.click(handleFor(sampleDeck.cards.at(-1)?.kicker ?? ''));

    await userEvent.upload(screen.getByTestId('photo-input'), imageFile());
    expect(contactPhoto()).toHaveAttribute('src', FAKE_JPEG);
    await userEvent.keyboard('{Escape}');

    unmount();
    renderView();
    expect(contactPhoto()).toHaveAttribute('src', FAKE_JPEG);

    await userEvent.click(handleFor(sampleDeck.cards.at(-1)?.kicker ?? ''));
    await userEvent.click(
      within(spotlight()).getByRole('button', { name: 'Remove photo' }),
    );
    expect(contactPhoto()).toHaveAttribute('src', photoPlaceholder);
    expect(
      within(spotlight()).getByRole('button', { name: 'Upload photo' }),
    ).toBeInTheDocument();

    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('drops the photo on Reset Everything', async () => {
    localStorage.setItem('cl_wrapped_photo', JSON.stringify(FAKE_JPEG));
    renderView();
    expect(contactPhoto()).toHaveAttribute('src', FAKE_JPEG);

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));

    expect(contactPhoto()).toHaveAttribute('src', photoPlaceholder);
  });
});

describe('WrappedView name prompt', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const openFirstCard = () =>
    userEvent.click(screen.getAllByRole('listitem')[0]);
  const nameDialog = () =>
    screen.queryByRole('dialog', { name: "What's your name?" });

  it('asks for the name before opening the first card', async () => {
    renderView();

    await openFirstCard();

    expect(nameDialog()).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /card$/ })).toBeNull();
  });

  it('opens the clicked card once the name is given', async () => {
    renderView();
    await openFirstCard();

    await userEvent.type(screen.getByRole('textbox'), 'Ada Lovelace{Enter}');

    expect(nameDialog()).toBeNull();
    expect(
      screen.getByRole('dialog', { name: 'Jobs applied card' }),
    ).toBeInTheDocument();
  });

  it('puts the name on every card', async () => {
    renderView();
    await openFirstCard();
    await userEvent.type(screen.getByRole('textbox'), 'Ada Lovelace{Enter}');
    await userEvent.keyboard('{Escape}');

    const footers = [...document.querySelectorAll('.wrapped-gallery .footer')];
    const statFooters = footers.slice(0, -1);
    statFooters.forEach((footer) =>
      expect(footer).toHaveTextContent('Ada Lovelace'),
    );
    expect(
      document.querySelector('.wrapped-gallery .contact .role'),
    ).toHaveTextContent('Ada Lovelace');
    expect(screen.queryByText('Raiyad Raad')).toBeNull();
  });

  it('only asks once, even after a reload', async () => {
    const { unmount } = renderView();
    await openFirstCard();
    await userEvent.type(screen.getByRole('textbox'), 'Ada{Enter}');
    unmount();

    renderView();
    await openFirstCard();

    expect(nameDialog()).toBeNull();
    expect(
      screen.getByRole('dialog', { name: 'Jobs applied card' }),
    ).toBeInTheDocument();
  });

  it('keeps every name off the cards with "Don\'t use my name"', async () => {
    const { unmount } = renderView();
    await openFirstCard();

    await userEvent.click(
      screen.getByRole('button', { name: "Don't use my name" }),
    );

    expect(
      screen.getByRole('dialog', { name: 'Jobs applied card' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(sampleDeck.author)).not.toBeInTheDocument();
    expect(document.querySelector('.contact .role')).toBeNull();
    unmount();

    renderView();
    await openFirstCard();
    expect(nameDialog()).toBeNull();
  });

  it('opens nothing and asks again when dismissed', async () => {
    renderView();
    await openFirstCard();

    await userEvent.keyboard('{Escape}');
    expect(nameDialog()).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();

    await openFirstCard();
    expect(nameDialog()).toBeInTheDocument();
  });

  it('forgets the name on Reset Everything', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ authorName: 'Ada' }));
    renderView();

    await userEvent.click(
      screen.getByRole('button', { name: 'Reset Everything' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));
    await openFirstCard();

    expect(nameDialog()).toBeInTheDocument();
  });
});

describe('sampleDeck', () => {
  it('has unique card ids and ends with the contact card', () => {
    const ids = sampleDeck.cards.map((card) => card.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(sampleDeck.cards.at(-1)?.type).toBe('contact');
  });
});
