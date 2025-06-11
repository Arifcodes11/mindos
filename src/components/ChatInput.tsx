"use client";
import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  chatMessage: string;
  setChatMessage: React.Dispatch<React.SetStateAction<string>>;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  chatMessage,
  setChatMessage
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    setChatMessage(chatMessage); // Ensure internal state is in sync with prop
    adjustTextareaHeight();
  }, [chatMessage, setChatMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatMessage.trim()) {
      onSendMessage(chatMessage);
      setChatMessage(''); // Clear input after sending
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="bg-gray-800 rounded-xl p-2 flex flex-col gap-2 relative shadow-lg">
        <div className="flex items-center relative">
          <button className="p-2 rounded-lg text-gray-400 hover:bg-gray-700/10 active:bg-gray-700/20" aria-label="Add more context">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <textarea
            ref={textareaRef}
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            className="flex-1 text-base bg-transparent text-white placeholder-gray-400 focus:outline-none resize-none min-h-[24px] max-h-[150px] overflow-hidden pl-2 pr-12"
            rows={1}
          />
          <button
            type="submit"
            disabled={!chatMessage.trim()}
            className={`absolute right-0 p-2.5 rounded-lg transition-colors ${
              chatMessage.trim()
                ? 'text-gray-400 hover:bg-gray-700 active:bg-gray-600'
                : 'text-gray-500 cursor-not-allowed'
            }`}
            aria-label="Send message"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-700 mx-2">
          <button className="px-3 py-1.5 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Search</button>
          <button className="px-3 py-1.5 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Reason</button>
          <button className="px-3 py-1.5 text-sm bg-gray-700 rounded-full text-gray-300 hover:bg-gray-600 transition-colors">Deep research</button>
        </div>
      </div>
    </form>
  );
};

export default ChatInput; 