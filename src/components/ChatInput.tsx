"use client";
import React, { useState } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isTyping: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, isTyping }) => {
  const [value, setValue] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSend(value);
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSend} className="w-full flex items-center gap-2 px-0 pb-6 pt-2 bg-transparent sticky bottom-0">
      <div className="flex items-center w-full max-w-3xl mx-auto bg-gray-800 rounded-2xl shadow-lg px-6 py-3 gap-2 border border-gray-700">
        <textarea
          className="flex-1 resize-none rounded-lg bg-gray-900 text-white p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[56px] max-h-40 border-none scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-900"
          rows={1}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Type your message..."
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition flex items-center justify-center h-10 w-10 shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      {isTyping && <div className="ml-2 text-gray-400 animate-pulse">Assistant is typing...</div>}
    </form>
  );
};

export default ChatInput; 