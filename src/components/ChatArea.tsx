import React from 'react';
import ReactMarkdown from 'react-markdown';
import 'prismjs/themes/prism-tomorrow.css';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatAreaProps {
  messages: Message[];
  isTyping?: boolean;
}

const TypingDots = () => (
  <div className="flex items-center gap-1 mt-2 ml-10">
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
  </div>
);

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isTyping }) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-800 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex items-center ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {msg.role === 'assistant' && (
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mr-2">🤖</div>
          )}
          <div
            className={`max-w-xl px-5 py-3 rounded-2xl shadow-lg text-base whitespace-pre-line border '
              ${msg.role === 'user' ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-br-md border-blue-400' : 'bg-gradient-to-br from-gray-700 to-gray-800 text-gray-100 rounded-bl-md border-gray-600'}
            `}
          >
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
          {msg.role === 'user' && (
            <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center ml-2">🧑</div>
          )}
        </div>
      ))}
      {isTyping && (
        <div className="flex items-center justify-start">
          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mr-2">🤖</div>
          <div className="max-w-xl px-5 py-3 rounded-2xl shadow-lg text-base bg-gradient-to-br from-gray-700 to-gray-800 text-gray-100 border border-gray-600">
            <TypingDots />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatArea; 