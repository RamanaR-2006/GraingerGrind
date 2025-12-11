import React from 'react';

interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onDismiss }) => {
  return (
    <div className="bg-red-600 text-white p-4 rounded-lg mb-4 flex justify-between items-center">
      <div>
        <p className="font-semibold">Error</p>
        <p>{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="ml-4 text-white hover:text-gray-200 text-2xl"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;


