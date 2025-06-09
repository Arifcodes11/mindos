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

type ChatWithMessages = Chat & { messages: Message[] };

const Dashboard: React.FC = () => {
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Persist chats
  useEffect(() => {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Select chat
  const selectChat = (id: string) => {
    setSelectedChatId(id);
    if (isMobile) {
      setSidebarOpen(false);
    }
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
    if (isMobile) {
      setSidebarOpen(false);
    }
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
    setChats(chats.map(c => c.id === id ? { ...c, title: newTitle } : c));
  };

  // Send message
  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const newMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
    };

    setMessages(prev => [...prev, newMessage]);
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: 'This is a simulated AI response. In a real application, this would be the response from your AI model.',
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);

  return (
    <div className="flex h-[100dvh] w-full bg-gray-900 text-white overflow-hidden">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-3 rounded-lg bg-gray-800 hover:bg-gray-700 shadow-lg"
        aria-label="Toggle menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <div className={`
        fixed md:static inset-y-0 left-0 z-40
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        w-[85%] max-w-[320px] md:w-72
      `}>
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
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Chat Area */}
        <div className="flex-1 overflow-hidden">
          {selectedChat ? (
            <div className="h-full flex flex-col">
              <div className="flex-1 overflow-y-auto">
                <ChatArea messages={messages} isTyping={isTyping} />
              </div>
              <div className="w-full p-4 bg-gray-800 border-t border-gray-700">
                <ChatInput onSendMessage={sendMessage} />
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-800 px-4">
              <div className="text-center w-full max-w-sm">
                <h2 className="text-2xl font-semibold text-white mb-3">Welcome to Second Brain</h2>
                <p className="text-gray-400 mb-6">Start a new chat to begin your conversation</p>
                <button
                  onClick={() => newChat()}
                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors text-base font-medium"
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
              className="mt-6 w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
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