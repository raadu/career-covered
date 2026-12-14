import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import CardGallery from './components/CardGallery';
import CardSpotlight from './components/CardSpotlight';
import CardToolDialog from './components/CardToolDialog';
import ConfirmDialog from './components/ConfirmDialog';
import ExportButtons from './components/ExportButtons';
import type { ExportMode } from './components/ExportDialog';
import ExportFlow from './components/ExportFlow';
import NameDialog from './components/NameDialog';
import ThemePicker from './components/ThemePicker';
import WrappedFooter from './components/WrappedFooter';
import WrappedHeader from './components/WrappedHeader';
import { ThemeContext } from './context/ThemeContext';
import { sampleDeck } from './data/sampleDeck';
import { useCardOpening } from './hooks/useCardOpening';
import { useDeckState } from './hooks/useDeckState';
import { useDeckTexts } from './hooks/useDeckTexts';
import { useMonthPicks } from './hooks/useMonthPicks';
import { useOpenCardEditor } from './hooks/useOpenCardEditor';
import { usePhoto } from './hooks/usePhoto';
import { useWrappedTheme } from './hooks/useWrappedTheme';
import type { CardFormat, WrappedCardData } from './types';
import { buildDeck } from './utils/buildDeck';
import { defaultDeckTexts } from './utils/cardTexts';
import { orderCards } from './utils/deckState';
import './styles/wrapped.css';
import './styles/themes.css';

const DEFAULT_CARD_IDS = sampleDeck.cards.map((card) => card.id);
const DEFAULT_TEXTS = defaultDeckTexts(sampleDeck);
const CHART_CARD_IDS = sampleDeck.cards
  .filter((card) => card.type === 'stat' && card.body.kind === 'chart')
  .map((card) => card.id);

const WrappedView = () => {
  const [format, setFormat] = useState<CardFormat>('story');
  const [cardToRemove, setCardToRemove] = useState<WrappedCardData | null>(
    null,
  );
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [exportMode, setExportMode] = useState<ExportMode | null>(null);
  const {
    cardIds,
    disabledIds,
    authorName,
    swapCards,
    disableCard,
    enableCard,
    hidesName,
    setAuthorName,
    hideAuthorName,
    resetDeck,
  } = useDeckState(DEFAULT_CARD_IDS);
  const {
    openCardId,
    isAskingName,
    requestOpen,
    submitName,
    skipName,
    dismissName,
    closeCard,
  } = useCardOpening(
    authorName !== null || hidesName,
    setAuthorName,
    hideAuthorName,
  );
  const { texts, editDeckText, editCardTexts, resetTexts } =
    useDeckTexts(DEFAULT_TEXTS);
  const { picks, pickMonth, resetPicks } = useMonthPicks(CHART_CARD_IDS);
  const { photo, uploadPhoto, removePhoto } = usePhoto();
  const { theme, setTheme, resetTheme } = useWrappedTheme();
  const { editor, tool, closeTool, chooseMonth, saveLinks } = useOpenCardEditor(
    {
      openCardId,
      setAuthorName,
      editDeckText,
      editCardTexts,
      pickMonth,
      photo: { hasPhoto: photo !== null, uploadPhoto, removePhoto },
    },
  );

  const deck = buildDeck(sampleDeck, {
    authorName,
    hidesName,
    texts,
    picks,
    photo,
  });
  const cards = orderCards(deck.cards, cardIds);
  const openIndex = cards.findIndex((card) => card.id === openCardId);
  const sharedCards = cards.filter((card) => !disabledIds.includes(card.id));

  const confirmRemoval = () => {
    if (cardToRemove) disableCard(cardToRemove.id);
    setCardToRemove(null);
  };

  const confirmReset = () => {
    resetDeck();
    resetTexts();
    resetPicks();
    removePhoto();
    resetTheme();
    setIsResetOpen(false);
  };

  return (
    <ThemeContext.Provider value={theme}>
      <div className="wrapped-root" data-theme={theme}>
        <Helmet>
          <title>Make Your Own Wrapped | Career Covered</title>
          <meta
            name="description"
            content="Turn your job search year into shareable story and LinkedIn cards."
          />
        </Helmet>
        <ThemePicker value={theme} onChange={setTheme} />
        <WrappedHeader
          format={format}
          onFormatChange={setFormat}
          onResetRequest={() => setIsResetOpen(true)}
          onExportRequest={setExportMode}
        />
        <CardGallery
          deck={deck}
          cards={cards}
          format={format}
          disabledIds={disabledIds}
          onSwap={swapCards}
          onRemoveRequest={setCardToRemove}
          onRestore={enableCard}
          onOpen={requestOpen}
        />
        <section className="wrapped-cta" aria-label="Share or download">
          <p className="wrapped-cta-title">Happy with your wrapped?</p>
          <ExportButtons onRequest={setExportMode} isLarge />
        </section>
        <WrappedFooter />
        {exportMode && (
          <ExportFlow
            mode={exportMode}
            format={format}
            deck={deck}
            cards={sharedCards}
            onClose={() => setExportMode(null)}
          />
        )}
        {openIndex !== -1 && (
          <CardSpotlight
            card={cards[openIndex]}
            deck={deck}
            format={format}
            position={openIndex + 1}
            total={cards.length}
            isDisabled={disabledIds.includes(cards[openIndex].id)}
            onFormatChange={setFormat}
            editor={editor}
            onClose={closeCard}
          />
        )}
        {openIndex !== -1 && tool && (
          <CardToolDialog
            tool={tool}
            card={cards[openIndex]}
            onPickMonth={chooseMonth}
            onSaveLinks={saveLinks}
            onDismiss={closeTool}
          />
        )}
        {isAskingName && (
          <NameDialog
            onSubmit={submitName}
            onSkip={skipName}
            onDismiss={dismissName}
          />
        )}
        {cardToRemove && (
          <ConfirmDialog
            kicker={cardToRemove.kicker}
            title="You don't want this card?"
            confirmLabel="Nope, remove it"
            cancelLabel="Nah, Keep it!"
            onConfirm={confirmRemoval}
            onCancel={() => setCardToRemove(null)}
          />
        )}
        {isResetOpen && (
          <ConfirmDialog
            title="Back to basic?"
            confirmLabel="Yup"
            cancelLabel="Nope"
            onConfirm={confirmReset}
            onCancel={() => setIsResetOpen(false)}
          />
        )}
      </div>
    </ThemeContext.Provider>
  );
};

export default WrappedView;
