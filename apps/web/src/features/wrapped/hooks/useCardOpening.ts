import { useState } from 'react';

// Opening a card needs the author's name first: the first time, the clicked
// card waits while the name prompt is shown, then opens once it's answered
// with a name or with "Don't use my name".
export const useCardOpening = (
  hasAnsweredName: boolean,
  saveAuthorName: (name: string) => void,
  hideAuthorName: () => void,
) => {
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [cardAwaitingName, setCardAwaitingName] = useState<string | null>(null);

  const requestOpen = (id: string) => {
    if (hasAnsweredName) setOpenCardId(id);
    else setCardAwaitingName(id);
  };

  const openAwaitingCard = () => {
    setOpenCardId(cardAwaitingName);
    setCardAwaitingName(null);
  };

  const submitName = (name: string) => {
    saveAuthorName(name);
    openAwaitingCard();
  };

  const skipName = () => {
    hideAuthorName();
    openAwaitingCard();
  };

  return {
    openCardId,
    isAskingName: cardAwaitingName !== null,
    requestOpen,
    submitName,
    skipName,
    dismissName: () => setCardAwaitingName(null),
    closeCard: () => setOpenCardId(null),
  };
};
