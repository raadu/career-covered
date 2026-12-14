import { CREATOR_URL } from '../constants';

const WrappedFooter = () => (
  <footer className="wrapped-footer">
    <p>
      Users can create cards by writing anything they want. This website is not
      liable for the user's creations.
    </p>
    <p>
      If you have problems with any contents here or want to talk business
      contact{' '}
      <a href={CREATOR_URL} target="_blank" rel="noopener noreferrer">
        me
      </a>
    </p>
  </footer>
);

export default WrappedFooter;
