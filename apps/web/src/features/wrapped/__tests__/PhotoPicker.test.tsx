import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactPhoto from '../components/ContactPhoto';
import PhotoPicker from '../components/PhotoPicker';
import { CardEditingContext } from '../context/CardEditingContext';
import { editorStub } from './editorStub';
import { imageFile } from './photoPipelineStub';

const input = () => screen.getByTestId('photo-input') as HTMLInputElement;

describe('PhotoPicker', () => {
  it('opens the file picker for images when the placeholder is clicked', async () => {
    render(
      <PhotoPicker src="placeholder.svg" name="Ada" editor={editorStub()} />,
    );
    let opened = false;
    input().addEventListener('click', () => {
      opened = true;
    });

    await userEvent.click(screen.getByRole('button', { name: 'Upload photo' }));

    expect(opened).toBe(true);
    expect(input()).toHaveAttribute('accept', 'image/*');
    expect(screen.queryByRole('button', { name: 'Remove photo' })).toBeNull();
  });

  it('hands the chosen file over, and takes the same file again', async () => {
    const editor = editorStub();
    render(<PhotoPicker src="placeholder.svg" name="Ada" editor={editor} />);
    const file = imageFile();

    await userEvent.upload(input(), file);
    await userEvent.upload(input(), file);

    expect(editor.uploadPhoto).toHaveBeenCalledTimes(2);
    expect(editor.uploadPhoto).toHaveBeenCalledWith(file);
  });

  it('offers to change or remove a chosen photo', async () => {
    const editor = editorStub({ hasPhoto: true });
    render(<PhotoPicker src="me.jpg" name="Ada" editor={editor} />);

    expect(
      screen.getByRole('button', { name: 'Change photo' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo' }));

    expect(editor.removePhoto).toHaveBeenCalledOnce();
  });
});

describe('ContactPhoto', () => {
  it('is a plain picture in the card list', () => {
    render(<ContactPhoto src="me.jpg" name="Ada" sticker="Open to work" />);

    expect(screen.getByRole('img', { name: 'Ada' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('becomes the photo picker on the open card', () => {
    render(
      <CardEditingContext.Provider value={editorStub()}>
        <ContactPhoto src="me.jpg" name="Ada" sticker="Open to work" />
      </CardEditingContext.Provider>,
    );

    expect(
      screen.getByRole('button', { name: 'Upload photo' }),
    ).toBeInTheDocument();
  });
});
