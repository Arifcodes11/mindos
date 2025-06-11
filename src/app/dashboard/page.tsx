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

  // State for Memory Management
  const [newMemoryTitle, setNewMemoryTitle] = useState('');
  const [newMemoryContent, setNewMemoryContent] = useState('');
  const [newMemoryTags, setNewMemoryTags] = useState('');
  interface Memory {
    id?: string;
    title: string;
    content: string;
    tags: string[];
  }
  const [memories, setMemories] = useState<Memory[]>([]); // To store fetched memories

  // State for Semantic Search
  interface Reference {
    id: string;
    title: string;
    content: string;
    tags: string[];
  }
  const [searchQuery, setSearchQuery] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [references, setReferences] = useState<Reference[]>([]);

  // Dummy user data for profile (will be fetched from backend)
  const [userProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    memberSince: 'January 2023',
  });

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

    // TODO: Replace with actual API call to your backend AI service
    try {
      // const response = await fetch('/api/chat', {
      //   method: 'POST',
      //   headers: {'Content-Type': 'application/json'},
      //   body: JSON.stringify({ chatId: selectedChatId, message: content }),
      // });
      // const data = await response.json();
      // const aiResponse: Message = { id: uuidv4(), role: 'assistant', content: data.reply };
      // setMessages(prev => [...prev, aiResponse]);

      // Simulated AI response
      setTimeout(() => {
        const aiResponse: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: 'This is a simulated AI response. Integrate your /api/chat endpoint here.'
        };
        setMessages(prev => [...prev, aiResponse]);
      }, 1000);

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { id: uuidv4(), role: 'assistant', content: 'Error: Could not get a response.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Backend Integration: Memory Management Functions
  const fetchMemories = async () => {
    try {
      // TODO: Replace with actual API call to GET /memories
      // const response = await fetch('/api/memories');
      // const data = await response.json();
      // setMemories(data);
      console.log('Fetching memories...');
      // Simulated data
      setMemories([
        { id: uuidv4(), title: 'First Memory Title', content: 'A short snippet of your memory content...', tags: ['idea', 'project'] },
        { id: uuidv4(), title: 'Second Memory Title (Link)', content: 'https://example.com/some-link', tags: ['research', 'web'] },
      ]);
    } catch (error) {
      console.error('Error fetching memories:', error);
    }
  };

  const handleAddMemory = async () => {
    if (!newMemoryContent) {
      alert('Memory content cannot be empty.');
      return;
    }
    const newMemory = {
      title: newMemoryTitle,
      content: newMemoryContent,
      tags: newMemoryTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
    };

    try {
      // TODO: Replace with actual API call to POST /memories
      // const response = await fetch('/api/memories', {
      //   method: 'POST',
      //   headers: {'Content-Type': 'application/json'},
      //   body: JSON.stringify(newMemory),
      // });
      // const data = await response.json();
      // if (response.ok) {
      //   setMemories(prev => [data, ...prev]); // Add new memory to the top
      //   setNewMemoryTitle('');
      //   setNewMemoryContent('');
      //   setNewMemoryTags('');
      //   alert('Memory added successfully!');
      // } else {
      //   alert('Failed to add memory.');
      // }
      console.log('Adding memory:', newMemory);
      // Simulated success
      setMemories(prev => [{ id: uuidv4(), ...newMemory }, ...prev]);
      setNewMemoryTitle('');
      setNewMemoryContent('');
      setNewMemoryTags('');
      alert('Memory added successfully (simulated)!');
    } catch (error) {
      console.error('Error adding memory:', error);
      alert('Error adding memory.');
    }
  };

  interface Memory {
    id?: string;
    title: string;
    content: string;
    tags: string[];
  }

  const handleEditMemory = async (id: string, updatedMemory: Memory) => {
    try {
      // TODO: Replace with actual API call to PUT /memories/:id
      // const response = await fetch(`/api/memories/${id}`, {
      //   method: 'PUT',
      //   headers: {'Content-Type': 'application/json'},
      //   body: JSON.stringify(updatedMemory),
      // });
      // if (response.ok) {
      //   setMemories(prev => prev.map(mem => mem.id === id ? { ...mem, ...updatedMemory } : mem));
      //   alert('Memory updated successfully!');
      // } else {
      //   alert('Failed to update memory.');
      // }
      console.log(`Editing memory ${id}:`, updatedMemory);
      setMemories(prev => prev.map(mem => mem.id === id ? { ...mem, ...updatedMemory } : mem));
      alert('Memory updated successfully (simulated)!');
    } catch (error) {
      console.error('Error updating memory:', error);
      alert('Error updating memory.');
    }
  };

  const handleDeleteMemory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this memory?')) return;
    try {
      // TODO: Replace with actual API call to DELETE /memories/:id
      // const response = await fetch(`/api/memories/${id}`, { method: 'DELETE' });
      // if (response.ok) {
      //   setMemories(prev => prev.filter(mem => mem.id !== id));
      //   alert('Memory deleted successfully!');
      // } else {
      //   alert('Failed to delete memory.');
      // }
      console.log(`Deleting memory ${id}`);
      setMemories(prev => prev.filter(mem => mem.id !== id));
      alert('Memory deleted successfully (simulated)!');
    } catch (error) {
      console.error('Error deleting memory:', error);
      alert('Error deleting memory.');
    }
  };

  // Backend Integration: Semantic Search Functions
  const handleSemanticSearch = async () => {
    if (!searchQuery.trim()) {
      alert('Please enter a search query.');
      return;
    }
    setAiAnswer('Searching...');
    setReferences([]);
    try {
      // TODO: Replace with actual API call to POST /ai/search
      // const response = await fetch('/api/ai/search', {
      //   method: 'POST',
      //   headers: {'Content-Type': 'application/json'},
      //   body: JSON.stringify({ query: searchQuery }),
      // });
      // const data = await response.json();
      // if (response.ok) {
      //   setAiAnswer(data.answer);
      //   setReferences(data.references);
      // } else {
      //   setAiAnswer('Error: Could not get a search result.');
      //   setReferences([]);
      // }
      console.log('Performing semantic search for:', searchQuery);
      // Simulated response
      setAiAnswer('This is a simulated AI-generated answer based on your query. Integrate your /api/ai/search endpoint here.');
      setReferences([
        { id: uuidv4(), title: 'Simulated Ref 1', content: 'Snippet from a memory about startups...', tags: ['startup'] },
        { id: uuidv4(), title: 'Simulated Ref 2', content: 'Snippet from a memory about marketing strategies...', tags: ['marketing'] },
      ]);
    } catch (error) {
      console.error('Error during semantic search:', error);
      setAiAnswer('Error: Could not perform search.');
      setReferences([]);
    }
  };

  // Backend Integration: Profile Data Fetching (if needed on load)
  useEffect(() => {
    // TODO: Fetch real user profile data here when dashboard loads or profile modal opens
    // Example: fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      // TODO: Replace with actual API call to GET /auth/session or /users/me
      // const response = await fetch('/api/auth/session'); // Or a dedicated /api/users/me endpoint
      // const data = await response.json();
      // if (response.ok && data.user) {
      //   setUserProfile(data.user);
      // } else {
      //   console.warn('Failed to fetch user profile or user not logged in.');
      // }
      console.log('Fetching user profile (simulated)...');
      // Simulated fetch
      // setUserProfile({ name: 'Simulated User', email: 'simulated@example.com', memberSince: 'Feb 2023' });
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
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
              onClick={() => {
                setShowProfile(true);
                fetchUserProfile(); // Fetch profile data when opening the modal
              }}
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
                  value={newMemoryTitle}
                  onChange={(e) => setNewMemoryTitle(e.target.value)}
                />
                <textarea
                  placeholder="Your memory content (text, URLs, notes)"
                  rows={5}
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-3 focus:outline-none focus:border-blue-500"
                  value={newMemoryContent}
                  onChange={(e) => setNewMemoryContent(e.target.value)}
                ></textarea>
                <input
                  type="text"
                  placeholder="Tags (e.g., #idea, #work, #personal) - comma separated"
                  className="w-full p-3 rounded-lg bg-gray-700/50 text-white placeholder-gray-400 border border-gray-600 mb-4 focus:outline-none focus:border-blue-500"
                  value={newMemoryTags}
                  onChange={(e) => setNewMemoryTags(e.target.value)}
                />
                <button
                  onClick={handleAddMemory}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-500 hover:to-purple-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-lg"
                >
                  Add Memory
                </button>
              </div>

              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Your Memories</h3>
                <div className="space-y-4">
                  {memories.length > 0 ? (
                    memories.map((memory) => (
                      <div key={memory.id} className="bg-gray-700/50 p-4 rounded-lg border border-gray-600 flex justify-between items-center">
                        <div>
                          <p className="font-medium text-lg">{memory.title || 'No Title'}</p>
                          <p className="text-gray-400 text-sm">{memory.content.substring(0, 70)}{memory.content.length > 70 ? '...' : ''}</p>
                          <p className="text-blue-300 text-xs mt-1">{memory.tags.map((tag: string) => `#${tag}`).join(', ')}</p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => memory.id && handleEditMemory(memory.id, { title: 'Updated Title', content: 'Updated content.', tags: ['updated'] })}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => memory.id && handleDeleteMemory(memory.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-center">No memories yet. Add one above!</p>
                  )}
                </div>
                <div className="flex justify-center mt-6">
                  <button
                    onClick={fetchMemories} // Placeholder for loading more
                    className="bg-gray-700/70 hover:bg-gray-600/70 text-white px-4 py-2 rounded-lg font-medium text-sm border border-gray-600"
                  >
                    Load More
                  </button>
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                ></textarea>
                <button
                  onClick={handleSemanticSearch}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-700 hover:from-purple-500 hover:to-pink-600 text-white font-semibold py-3 rounded-lg transition-colors shadow-lg"
                >
                  Search Memories
                </button>
              </div>

              <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">AI-Generated Answer</h3>
                <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600 mb-6">
                  {aiAnswer ? (
                    <p className="text-gray-200">{aiAnswer}</p>
                  ) : (
                    <p className="text-gray-400">Your AI-generated answer will appear here.</p>
                  )}
                </div>

                <h3 className="text-xl font-semibold text-white mb-4">References</h3>
                <div className="space-y-3">
                  {references.length > 0 ? (
                    references.map((ref) => (
                      <div key={ref.id} className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                        <p className="font-medium text-blue-300">{ref.title}</p>
                        <p className="text-gray-400 text-sm">&quot;{ref.content.substring(0, 100)}{ref.content.length > 100 ? '...' : ''}&quot;</p>
                        <p className="text-blue-300 text-xs mt-1">{ref.tags.map((tag: string) => `#${tag}`).join(', ')}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-center">References will appear here after a search.</p>
                  )}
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
              <p><span className="font-semibold text-white">Name:</span> {userProfile.name}</p>
              <p><span className="font-semibold text-white">Email:</span> {userProfile.email}</p>
              <p><span className="font-semibold text-white">Member Since:</span> {userProfile.memberSince}</p>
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