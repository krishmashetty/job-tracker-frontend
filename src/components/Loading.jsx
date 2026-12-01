import { LoaderCircle } from 'lucide-react';

const Loading = ({ message = 'Loading...', fullPage = false }) => {
  return (
    <div
      className={fullPage ? 'loading-fullpage' : 'loading-inline'}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        className="loading-spinner"
        size={fullPage ? 32 : 24}
        strokeWidth={1.8}
      />
      <p className="loading-text">{message}</p>
    </div>
  );
};

export default Loading;
