"use client";
import React, { useEffect, useState } from 'react';
import Sidebar, { Chat } from '@/components/Sidebar';
import ChatArea, { Message } from '@/components/ChatArea';
import ChatInput from '@/components/ChatInput';
import { v4 as uuidv4 } from 'uuid';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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

type DashboardView = 'chat' | 'memories' | 'search';

const Dashboard: React.FC = () => {
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<DashboardView>('chat');
  const [showProfile, setShowProfile] = useState(false);

  // Persist chats
  useEffect(() => {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Select chat
  const selectChat = (id: string) => {
    setSelectedChatId(id);
    setSidebarOpen(false);
    setCurrentView('chat');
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
    setCurrentView('chat');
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

  const handleLogout = () => {
    // Implement your logout logic here
    alert('Logging out...');
    // Example: redirect to login page
    // window.location.href = '/login';
  };

  return (
    <div className="flex h-[100dvh] w-full bg-gradient-to-b from-gray-900 via-black to-gray-900 text-white overflow-hidden">
      {/* Animated Background - Mimicking Landing Page */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-purple-500/10 to-transparent opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse opacity-70" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0)))]" />
      </div>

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

      {/* Profile Avatar and Dropdown Menu */}
      <div className="absolute top-4 right-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar className="cursor-pointer border border-gray-700 hover:border-gray-500 transition-colors duration-200">
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-gray-800/90 backdrop-blur-md text-white border border-gray-700 rounded-lg p-2 mr-2 mt-2">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-700"/>
            <DropdownMenuItem
              onClick={() => setShowProfile(true)}
              className="focus:bg-gray-700 focus:text-white cursor-pointer"
            >
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleLogout}
              className="focus:bg-red-600 focus:text-white cursor-pointer text-red-400 hover:text-red-300"
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
          bg-gray-900/90 backdrop-blur-md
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
        {/* View Selection Tabs/Buttons */}
        <div className="w-full bg-gray-900/50 backdrop-blur-md p-4 flex justify-center space-x-4 border-b border-gray-800">
          <button
            onClick={() => setCurrentView('chat')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              currentView === 'chat' ? 'bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/70'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setCurrentView('memories')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              currentView === 'memories' ? 'bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/70'
            }`}
          >
            Memories
          </button>
          <button
            onClick={() => setCurrentView('search')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              currentView === 'search' ? 'bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/70'
            }`}
          >
            Semantic Search
          </button>
        </div>

        {/* Content Area based on currentView */}
        <div className="flex-1 overflow-hidden w-full flex flex-col items-center">
          {currentView === 'chat' && (
            selectedChat ? (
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
              <div className="h-full flex flex-col items-center justify-center bg-gray-900/50 w-full px-4 md:px-8 lg:px-12 rounded-lg m-4">
                <h2 className="text-3xl font-semibold text-white mb-8 text-center">What can I help with?</h2>
                <div className="w-full max-w-3xl">
                  <ChatInput onSendMessage={sendMessage} />
                </div>
                <div className="w-full flex justify-center mt-4">
                  <button
                    onClick={() => newChat()}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-700 text-white px-6 py-3 rounded-lg hover:from-blue-500 hover:to-purple-600 transition-colors text-base font-medium shadow-lg"
                  >
                    New Chat
                  </button>
                </div>
              </div>
            )
          )}

          {currentView === 'memories' && (
            <div className="flex-1 w-full px-4 md:px-8 lg:px-12 py-8 overflow-y-auto">
              <h2 className="text-3xl font-semibold text-white mb-6 text-center">Memory Management</h2>
              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg mb-8 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Add New Memory</h3>
                <input
                  type="text"
                  placeholder="Memory Title (optional)"
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-3 focus:outline-none focus:border-blue-500"
                />
                <textarea
                  placeholder="Your memory content (text, URLs, notes)"
                  rows={5}
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-3 focus:outline-none focus:border-blue-500"
                ></textarea>
                <input
                  type="text"
                  placeholder="Tags (e.g., #idea, #work, #personal) - comma separated"
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-4 focus:outline-none focus:border-blue-500"
                />
                <button className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-500 hover:to-purple-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-lg">
                  Add Memory
                </button>
              </div>

              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Your Memories</h3>
                <div className="space-y-4">
                  {/* Placeholder Memory Item 1 */}
                  <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-lg">First Memory Title</p>
                      <p className="text-gray-400 text-sm">A short snippet of your memory content...</p>
                      <p className="text-blue-300 text-xs mt-1">#idea, #project</p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="text-blue-400 hover:text-blue-300">Edit</button>
                      <button className="text-red-400 hover:text-red-300">Delete</button>
                    </div>
                  </div>
                  {/* Placeholder Memory Item 2 */}
                  <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-lg">Second Memory Title (Link)</p>
                      <p className="text-gray-400 text-sm">https://example.com/some-link</p>
                      <p className="text-blue-300 text-xs mt-1">#research, #web</p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="text-blue-400 hover:text-blue-300">Edit</button>
                      <button className="text-red-400 hover:text-red-300">Delete</button>
                    </div>
                  </div>
                  {/* Add more memory items as needed */}
                </div>
                <div className="flex justify-center mt-6">
                  <button className="bg-gray-700/70 hover:bg-gray-600/70 text-white px-4 py-2 rounded-lg font-medium text-sm border border-gray-600">Load More</button>
                </div>
              </div>
            </div>
          )}

          {currentView === 'search' && (
            <div className="flex-1 w-full px-4 md:px-8 lg:px-12 py-8 overflow-y-auto">
              <h2 className="text-3xl font-semibold text-white mb-6 text-center">Semantic Search (RAG)</h2>
              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg mb-8 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Ask Your Memories</h3>
                <textarea
                  placeholder="What do I know about startups? Show me all notes related to marketing."
                  rows={3}
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-4 focus:outline-none focus:border-blue-500"
                ></textarea>
                <button className="w-full bg-gradient-to-r from-purple-600 to-pink-700 hover:from-purple-500 hover:to-pink-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-lg">
                  Search Memories
                </button>
              </div>

              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">AI-Generated Answer</h3>
                <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600 mb-6">
                  <p className="text-gray-200">This is where the AI-generated answer will appear based on your query. It will be a coherent summary or direct response.</p>
                  <p className="text-gray-300 mt-2 text-sm">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
                </div>

                <h3 className="text-xl font-semibold text-white mb-4">References</h3>
                <div className="space-y-3">
                  {/* Placeholder Reference 1 */}
                  <div className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                    <p className="font-medium text-blue-300">Reference Title 1</p>
                    <p className="text-gray-400 text-sm">&quot;...snippet from memory 1 related to the answer...&quot;</p>
                    <p className="text-blue-300 text-xs mt-1">#startup, #finance</p>
                  </div>
                  {/* Placeholder Reference 2 */}
                  <div className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                    <p className="font-medium text-blue-300">Reference Title 2 (URL)</p>
                    <p className="text-gray-400 text-sm">&quot;...snippet from memory 2 related to the answer...&quot;</p>
                    <p className="text-blue-300 text-xs mt-1">#marketing, #strategy</p>
                  </div>
                  {/* Add more references as needed */}
                </div>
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

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800/90 backdrop-blur-md p-8 rounded-lg shadow-lg w-full max-w-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">User Profile</h2>
            <div className="space-y-4 text-gray-300">
              <p><span className="font-semibold text-white">Name:</span> John Doe</p>
              <p><span className="font-semibold text-white">Email:</span> john.doe@example.com</p>
              <p><span className="font-semibold text-white">Member Since:</span> January 2023</p>
              <p className="text-sm text-gray-400 mt-4">You can manage your profile settings and information here. This section will be expanded to include editable fields and more details.</p>
            </div>
            <button
              className="mt-8 w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition font-medium shadow-md"
              onClick={() => setShowProfile(false)}
            >
              Close Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 