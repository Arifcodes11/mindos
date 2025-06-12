"use client";
import React, { useRef, useEffect } from 'react';

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatAreaProps {
  messages: Message[];
  isTyping: boolean;
  theme: 'dark' | 'light';
  className?: string;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isTyping, theme, className }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={`flex flex-col space-y-4 p-4 ${className}`}>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[80%] rounded-lg p-3 ${
              message.sender === 'user'
                ? `${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500'} text-white`
                : `${theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'} ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
            }`}
          >
            {message.content}
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex justify-start">
          <div className={`max-w-[80%] rounded-lg p-3 ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'} ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <div className="flex space-x-2">
              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-100" />
              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-200" />
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatArea; 