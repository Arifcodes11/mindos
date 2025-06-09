"use client";
import React, { useState } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isTyping: boolean;
  onSettings: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, isTyping, onSettings }) => {
  const [value, setValue] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSend(value);
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSend} className="w-full flex items-end gap-2 p-4 bg-gray-900 border-t border-gray-800 sticky bottom-0">
      <button type="button" onClick={onSettings} className="mr-2 text-gray-400 hover:text-blue-400">
        <span className="text-2xl">⚙️</span>
      </button>
      <textarea
        className="flex-1 resize-none rounded-lg bg-gray-800 text-white p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] max-h-32"
        rows={1}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Type your message..."
      />
      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
      >
        Send
      </button>
      {isTyping && <div className="ml-2 text-gray-400 animate-pulse">Assistant is typing...</div>}
    </form>
  );
};

export default ChatInput; 