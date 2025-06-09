"use client";
import React, { useEffect, useState, useRef } from 'react';
import Sidebar, { Chat } from '@/components/Sidebar';
import ChatArea, { Message } from '@/components/ChatArea';
import ChatInput from '@/components/ChatInput';
import { v4 as uuidv4 } from 'uuid';

const DASHBOARD_STORAGE_KEY = 'chatgpt_dashboard_chats';

const getInitialChats = (): Chat[] => {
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

type ChatWithMessages = Chat & { messages: Message[] };

const Dashboard: React.FC = () => {
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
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
    setSidebarOpen(false);
  };

  // Delete chat
  const deleteChat = (id: string) => {
    const filtered = chats.filter(c => c.id !== id);
    setChats(filtered);
    if (selectedChatId === id && filtered.length > 0) setSelectedChatId(filtered[0].id);
    else if (filtered.length === 0) newChat();
  };

  // Rename chat
  const renameChat = (id: string, newTitle: string) => {
    setChats(chats.map(c => c.id === id ? { ...c, title: newTitle } : c));
  };

  // Send message
  const sendMessage = (message: string) => {
    if (!selectedChatId) return;
    setChats(chats => chats.map(chat =>
      chat.id === selectedChatId
        ? { ...chat, messages: [...chat.messages, { id: uuidv4(), role: 'user', content: message }] }
        : chat
    ));
    setIsTyping(true);
    setTimeout(() => {
      setChats(chats => chats.map(chat =>
        chat.id === selectedChatId
          ? { ...chat, messages: [...chat.messages, { id: uuidv4(), role: 'assistant', content: 'This is a mock response. (Add your AI logic here!)' }] }
          : chat
      ));
      setIsTyping(false);
    }, 1200);
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white">
      {/* Desktop Sidebar: expanded or collapsed */}
      <div className={`hidden md:flex h-full transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-14'} relative z-10`}> 
        {sidebarOpen ? (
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
        ) : (
          <div className="flex flex-col items-center justify-between h-full w-14 bg-gray-900 border-r border-gray-800">
            <button
              className="mt-4 p-2 rounded bg-gray-800 text-white hover:bg-gray-700"
              onClick={() => setSidebarOpen(true)}
              aria-label="Expand sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7l10 5-10 5V7z" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {/* Mobile Sidebar (overlays) */}
      <div className={`fixed inset-0 z-30 md:hidden transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar
          chats={chats}
          selectedChatId={selectedChatId}
          onNewChat={newChat}
          onSelectChat={selectChat}
          onDeleteChat={deleteChat}
          onRenameChat={renameChat}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
        />
        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-40 z-40" onClick={() => setSidebarOpen(false)} />
        )}
      </div>
      {/* Chat area always expands to fill available space */}
      <div className="relative flex flex-col flex-1 h-full transition-all duration-300">
        <ChatArea messages={selectedChat?.messages || []} isTyping={isTyping} />
        <ChatInput onSend={sendMessage} isTyping={isTyping} onSettings={() => setShowSettings(true)} />
      </div>
      {/* Settings Modal (dummy) */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Settings</h2>
            <p>Theme toggle and other settings coming soon!</p>
            <button className="mt-6 px-4 py-2 bg-blue-600 rounded text-white" onClick={() => setShowSettings(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 