import React from 'react';

interface SuccessMessageProps {
  message: string;
  onDismiss?: () => void;
}

const SuccessMessage: React.FC<SuccessMessageProps> = ({ message, onDismiss }) => {
  return (
    <div className="bg-green-600 text-white p-4 rounded-lg mb-4 flex justify-between items-center">
      <div>
        <p className="font-semibold">Success</p>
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

export default SuccessMessage;


