import { showToast } from 'components/common/Toast';
import { useLocalStorageState } from 'hooks/useLocalStorageState';
import { getLocalStorageItem } from 'utils/localStorageUtils';
import { isStoredPhoto, PhotoError, preparePhoto } from '../utils/photo';

export const PHOTO_STORAGE_KEY = 'wrapped_photo';

const showError = (message: string) =>
  showToast(message, { type: 'error', duration: 4000 });

// The contact card's photo, kept in the browser (no account, no upload).
export const usePhoto = () => {
  const [storedPhoto, setStoredPhoto] = useLocalStorageState<unknown>(
    PHOTO_STORAGE_KEY,
    null,
  );
  const photo = isStoredPhoto(storedPhoto) ? storedPhoto : null;

  const uploadPhoto = async (file: File) => {
    let prepared: string;
    try {
      prepared = await preparePhoto(file);
    } catch (error) {
      showError(
        error instanceof PhotoError
          ? error.message
          : "Couldn't add that photo.",
      );
      return;
    }

    setStoredPhoto(prepared);
    // Writes fail silently when storage is full; say so rather than losing
    // the photo on the next refresh.
    if (getLocalStorageItem(PHOTO_STORAGE_KEY) !== JSON.stringify(prepared)) {
      setStoredPhoto(photo);
      showError('Not enough browser storage to keep that photo.');
    }
  };

  const removePhoto = () => setStoredPhoto(null);

  return { photo, uploadPhoto, removePhoto };
};
