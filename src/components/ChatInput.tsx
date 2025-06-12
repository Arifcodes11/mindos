"use client";
import React from 'react';

export interface ChatInputProps {
  onSendMessage: (content: string) => void;
  chatMessage: string;
  setChatMessage: (message: string) => void;
  theme: 'dark' | 'light';
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, chatMessage, setChatMessage, theme }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatMessage.trim()) {
      onSendMessage(chatMessage);
      setChatMessage('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
          placeholder="Type your message..."
          className={`flex-1 p-2 rounded-lg ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'} ${theme === 'dark' ? 'text-white' : 'text-gray-900'} placeholder-${theme === 'dark' ? 'gray-400' : 'gray-500'} border ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
        />
        <button
          type="submit"
          disabled={!chatMessage.trim()}
          className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
        >
          Send
        </button>
      </div>

      <div className="flex flex-wrap gap-2 pt-1 border-t border-gray-700 mx-2">
        <button className="px-3 py-1 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Search</button>
        <button className="px-3 py-1 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Reason</button>
        <button className="px-3 py-1 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Deep research</button>
      </div>
    </form>
  );
};

export default ChatInput; 