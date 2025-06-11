"use client";
import React, { useRef, useEffect } from 'react';

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatAreaProps {
  messages: Message[];
  isTyping: boolean;
  className?: string;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isTyping, className }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  return (
    <div className={`flex-1 flex flex-col overflow-hidden ${className}`}>
      <div className="flex-grow overflow-y-auto custom-scrollbar">
        <div className="flex flex-col justify-end min-h-full">
          <div className="space-y-3 md:space-y-4 p-4 pb-0">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start gap-2 md:gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {message.sender === 'user' ? (
                      <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {/* Message Bubble */}
                  <div
                    className={`p-2.5 md:p-3 rounded-xl max-w-[85%] md:max-w-[70%] text-sm md:text-base ${
                      message.sender === 'user'
                        ? 'bg-gray-700 text-white rounded-tr-none'
                        : 'bg-gray-700 text-white rounded-tl-none'
                    }`}
                  >
                    {message.content}
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start gap-2 md:gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="bg-gray-700 text-white p-2.5 md:p-3 rounded-xl rounded-tl-none max-w-[85%] md:max-w-[70%] text-sm md:text-base">
                    <div className="typing-indicator flex space-x-1">
                      <span className="dot animate-bounce" style={{ animationDelay: '0s' }}>.</span>
                      <span className="dot animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
                      <span className="dot animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>
    </div>
  );
};

export default ChatArea; 