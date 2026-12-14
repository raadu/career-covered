import { useCardEditor } from '../context/CardEditingContext';
import EditableText from './EditableText';
import PhotoPicker from './PhotoPicker';

interface ContactPhotoProps {
  src: string;
  name: string;
  sticker: string;
}

const ContactPhoto = ({ src, name, sticker }: ContactPhotoProps) => {
  const editor = useCardEditor();

  return (
    <div className="photo-wrap">
      {editor ? (
        <PhotoPicker src={src} name={name} editor={editor} />
      ) : (
        <img className="photo" src={src} alt={name} />
      )}
      <span className="sticker">
        <EditableText text={sticker} field="sticker" />
      </span>
    </div>
  );
};

export default ContactPhoto;
