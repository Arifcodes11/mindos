"use client";
import React, { useEffect, useState } from 'react';
import Sidebar, { Chat } from '@/components/Sidebar';
import ChatArea, { Message } from '@/components/ChatArea';
import ChatInput from '@/components/ChatInput';
import { v4 as uuidv4 } from 'uuid';

const DASHBOARD_STORAGE_KEY = 'chatgpt_dashboard_chats';

const getInitialChats = (): ChatWithMessages[] => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (data) return JSON.parse(data);
  }
  return [
    { id: uuidv4(), title: 'New Chat', messages: [
      { id: uuidv4(), role: 'assistant', content: 'Hello! How can I help you today?' }
    ] }
  ];
};

interface ChatWithMessages extends Chat {
  messages: Message[];
}

const Dashboard: React.FC = () => {
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Persist chats
  useEffect(() => {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Select chat
  const selectChat = (id: string) => {
    setSelectedChatId(id);
    setSidebarOpen(false);
  };

  // New chat
  const newChat = (title?: string) => {
    const newId = uuidv4();
    const newChat: ChatWithMessages = {
      id: newId,
      title: title || 'New Chat',
      messages: [
        { id: uuidv4(), role: 'assistant', content: 'Hello! How can I help you today?' }
      ]
    };
    setChats([newChat, ...chats]);
    setSelectedChatId(newId);
    setMessages([]);
    setSidebarOpen(false);
  };

  // Delete chat
  const deleteChat = (id: string) => {
    const filtered = chats.filter(c => c.id !== id);
    setChats(filtered);
    if (selectedChatId === id && filtered.length > 0) setSelectedChatId(filtered[0].id);
    else if (filtered.length === 0) newChat();
    setMessages([]);
  };

  // Rename chat
  const renameChat = (id: string, newTitle: string) => {
    setChats(chats.map(chat => 
      chat.id === id ? { ...chat, title: newTitle } : chat
    ));
  };

  const selectedChat = chats.find(chat => chat.id === selectedChatId);

  const sendMessage = async (content: string) => {
    if (!selectedChatId) return;

    const newMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content
    };

    setMessages(prev => [...prev, newMessage]);
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: 'This is a simulated response. In a real app, this would be an API call to your AI service.'
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="flex h-[100dvh] w-full bg-gray-900 text-white overflow-hidden">
      {/* Menu Button - Shows when sidebar is closed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-50 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 shadow-lg"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Sidebar */}
      <div 
        className={`
          fixed
          top-0 left-0
          h-full
          w-[280px] md:w-[300px]
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          z-40
          bg-gray-900
        `}
      >
        <Sidebar
          chats={chats}
          selectedChatId={selectedChatId}
          onNewChat={newChat}
          onSelectChat={selectChat}
          onDeleteChat={deleteChat}
          onRenameChat={renameChat}
          onToggleSidebar={() => setSidebarOpen(false)}
          sidebarOpen={sidebarOpen}
        />
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className={`
        flex-1 flex flex-col items-center justify-between
        transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'md:ml-[300px] md:w-[calc(100%-300px)]' : 'md:ml-0 md:w-full'}
      `}>
        {/* Chat Area */}
        <div className="flex-1 overflow-hidden w-full flex flex-col items-center">
          {selectedChat ? (
            <div className="h-full w-full flex flex-col items-center">
              <div className="flex-1 overflow-y-auto w-full max-w-3xl px-4 md:px-8 lg:px-12 py-8">
                <ChatArea messages={messages} isTyping={isTyping} />
              </div>
              <div className="w-full flex justify-center">
                <div className="w-full max-w-3xl">
                  <ChatInput onSendMessage={sendMessage} />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-gray-900 w-full px-4 md:px-8 lg:px-12">
              <h2 className="text-3xl font-semibold text-white mb-8 text-center">What can I help with?</h2>
              <div className="w-full max-w-3xl">
                <ChatInput onSendMessage={sendMessage} />
              </div>
              <div className="w-full flex justify-center mt-4">
                <button
                  onClick={() => newChat()}
                  className="w-full bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors text-base font-medium"
                >
                  New Chat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Settings</h2>
            <p>Theme toggle and other settings coming soon!</p>
            <button
              className="mt-6 w-full bg-gray-700 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition font-medium"
              onClick={() => setShowSettings(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 