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
import { FaPlus, FaSearch, FaHistory, FaBell, FaUser, FaSignOutAlt, FaUpload, FaChartPie, FaRegClock, FaBars, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import MemoryModal from '@/components/MemoryModal';
import MemoryCard from '@/components/MemoryCard';

const DASHBOARD_STORAGE_KEY = 'chatgpt_dashboard_chats';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatWithMessages extends Chat {
  messages: ChatMessage[];
}

type DashboardView = 'chat' | 'memories' | 'search' | 'notifications' | 'upload' | 'visualize' | 'reminders';

interface Memory {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

type NewMemory = Omit<Memory, 'id' | 'createdAt'>;

interface Reminder {
  id: string;
  title: string;
  details: string;
  datetime: string;
}

// API Functions
const fetchMemories = async () => {
  const response = await fetch('/api/memories');
  if (!response.ok) throw new Error('Failed to fetch memories');
  return response.json();
};

const fetchChatHistory = async () => {
  const response = await fetch('/api/chat/history');
  if (!response.ok) throw new Error('Failed to fetch chat history');
  return response.json();
};

const searchMemories = async (query: string) => {
  const response = await fetch('/api/ai/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) throw new Error('Search failed');
  return response.json();
};

const getInitialChats = (): ChatWithMessages[] => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (data) return JSON.parse(data);
  }
  return [
    { 
      id: uuidv4(), 
      title: 'New Chat', 
      messages: [
        { 
          id: uuidv4(), 
          sender: 'assistant', 
          content: 'Hello! How can I help you today?',
          timestamp: new Date().toISOString()
        }
      ] 
    }
  ];
};

const Dashboard: React.FC = () => {
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<DashboardView>('chat');

  // State for Memory Management
  const [newMemory, setNewMemory] = useState<NewMemory>({
    title: "",
    content: "",
    tags: []
  });
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [memoryClusters, setMemoryClusters] = useState<any[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // State for Semantic Search
  const [searchQuery, setSearchQuery] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [references, setReferences] = useState<Memory[]>([]);

  // Dummy user data for profile (will be fetched from backend)
  const [userProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    memberSince: 'January 2023',
  });

  // Memory Management
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);

  // Queries
  const { data: memoriesData, isLoading: memoriesLoading } = useQuery({
    queryKey: ['memories'],
    queryFn: fetchMemories,
  });

  const { data: chatHistory, isLoading: chatLoading } = useQuery({
    queryKey: ['chatHistory'],
    queryFn: fetchChatHistory,
  });

  // Mutations
  const queryClient = useQueryClient();

  const searchMutation = useMutation({
    mutationFn: searchMemories,
    onSuccess: (data) => {
      setAiAnswer(data.answer);
      setReferences(data.references);
      toast.success('Search completed successfully');
    },
    onError: (error) => {
      toast.error('Search failed. Please try again.');
    },
  });

  const addMemoryMutation = useMutation({
    mutationFn: async (memory: NewMemory) => {
      const response = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...memory,
          createdAt: new Date().toISOString()
        }),
      });
      if (!response.ok) throw new Error('Failed to add memory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      toast.success('Memory added successfully');
      setShowMemoryModal(false);
      setNewMemory({ title: "", content: "", tags: [] });
    },
    onError: () => {
      toast.error('Failed to add memory');
    }
  });

  const editMemoryMutation = useMutation({
    mutationFn: async ({ id, memory }: { id: string; memory: Partial<Memory> }) => {
      const response = await fetch(`/api/memories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memory),
      });
      if (!response.ok) throw new Error('Failed to edit memory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      toast.success('Memory updated successfully');
      setShowMemoryModal(false);
      setEditingMemory(null);
    },
    onError: () => {
      toast.error('Failed to update memory');
    }
  });

  const deleteMemoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/memories/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete memory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      toast.success('Memory deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete memory');
    }
  });

  // Persist chats
  useEffect(() => {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Sync messages with selected chat
  useEffect(() => {
    const chat = chats.find(c => c.id === selectedChatId);
    if (chat) {
      setMessages(chat.messages);
    } else {
      setMessages([]);
    }
  }, [selectedChatId, chats]);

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
        { 
          id: uuidv4(), 
          sender: 'assistant', 
          content: 'Hello! How can I help you today?',
          timestamp: new Date().toISOString()
        }
      ]
    };
    setChats([newChat, ...chats]);
    setSelectedChatId(newId);
    setMessages(newChat.messages);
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

    const newMessage: ChatMessage = {
      id: uuidv4(),
      sender: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    setChats(prevChats => 
      prevChats.map(chat => 
        chat.id === selectedChatId 
          ? { ...chat, messages: [...chat.messages, newMessage] } 
          : chat
      )
    );
    setMessages(prev => [...prev, newMessage]);
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ chatId: selectedChatId, message: content }),
      });
      
      if (!response.ok) throw new Error('Failed to get response');
      
      const data = await response.json();
      const aiResponse: ChatMessage = { 
          id: uuidv4(),
        sender: 'assistant', 
        content: data.reply,
        timestamp: new Date().toISOString()
      };
      setChats(prevChats => 
        prevChats.map(chat => 
          chat.id === selectedChatId 
            ? { ...chat, messages: [...chat.messages, aiResponse] } 
            : chat
        )
      );
        setMessages(prev => [...prev, aiResponse]);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = { 
        id: uuidv4(), 
        sender: 'assistant', 
        content: 'Error: Could not get a response.',
        timestamp: new Date().toISOString()
      };
      setChats(prevChats => 
        prevChats.map(chat => 
          chat.id === selectedChatId 
            ? { ...chat, messages: [...chat.messages, errorMessage] } 
            : chat
        )
      );
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Backend Integration: Memory Management Functions
  const handleAddMemory = async (memory: NewMemory) => {
    addMemoryMutation.mutate(memory);
  };

  const handleEditMemory = async (memory: Memory) => {
    setEditingMemory(memory);
    setShowMemoryModal(true);
  };

  const handleUpdateMemory = async (memory: NewMemory) => {
    if (editingMemory) {
      editMemoryMutation.mutate({ id: editingMemory.id, memory: { ...memory, createdAt: editingMemory.createdAt } });
    }
  };

  const handleDeleteMemory = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this memory?')) {
      deleteMemoryMutation.mutate(id);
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
    searchMutation.mutate(searchQuery);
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

  // Add new functions for features
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      toast.success('File uploaded successfully');
      setShowUploadModal(false);
      setSelectedFile(null);
    } catch (error) {
      toast.error('Upload failed. Please try again.');
    }
  };

  const handleVisualizeMemories = async () => {
    try {
      const response = await fetch('/api/memories/visualize');
      if (!response.ok) throw new Error('Failed to fetch visualization data');
      const data = await response.json();
      setMemoryClusters(data);
      setShowVisualizationModal(true);
    } catch (error) {
      toast.error('Failed to load visualization');
    }
  };

  // Add new state for features
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVisualizationModal, setShowVisualizationModal] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: "", details: "", datetime: "" });

  // Add missing state
  const [chatMessage, setChatMessage] = useState('');

  // Reminders
  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReminder),
      });
      if (!response.ok) throw new Error('Failed to add reminder');
      toast.success('Reminder added successfully');
      setShowReminderModal(false);
      setNewReminder({ title: "", details: "", datetime: "" });
    } catch {
      toast.error('Failed to add reminder. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white font-spaceGrotesk">
      {/* Animated background orb */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute left-1/2 top-1/3 w-[600px] h-[600px] bg-gradient-to-br from-blue-600 via-purple-700 to-pink-500 opacity-30 rounded-full blur-3xl animate-pulse -translate-x-1/2" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 bg-white/5 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="md:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Second Brain
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentView("upload")} 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200" 
            title="Upload PDF"
          >
            <FaUpload />
          </button>
          <button 
            onClick={() => handleVisualizeMemories()}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200" 
            title="Visualize Memories"
          >
            <FaChartPie />
          </button>
          <button 
            onClick={() => setShowReminderModal(true)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200" 
            title="Reminders"
          >
            <FaRegClock />
          </button>
        <button
            onClick={() => setCurrentView("notifications")} 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200" 
            title="Notifications"
          >
            <FaBell />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
              <Avatar className="cursor-pointer">
                <AvatarImage src="/placeholder-user.jpg" alt="User Avatar" />
                <AvatarFallback className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {userProfile.email.charAt(0).toUpperCase()}
                </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-lg p-2">
              <DropdownMenuLabel className="px-2 py-1 text-sm font-semibold">
                {userProfile.name}
                <div className="text-xs text-gray-400">{userProfile.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              onClick={handleLogout}
                className="flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer hover:bg-white/20 transition-colors"
            >
                <FaSignOutAlt className="text-red-400" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
          <button 
            onClick={handleLogout} 
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200" 
            title="Sign Out"
          >
            <FaSignOutAlt />
          </button>
      </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-72px)]">
        {/* Sidebar */}
        <aside 
          className={`z-20 bg-white/10 backdrop-blur-md border-r border-white/10 w-64 flex flex-col transition-transform duration-300 fixed md:relative ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="p-4">
              <button
                onClick={() => { newChat(); }}
                className={`flex items-center gap-2 p-3 rounded-lg transition-all duration-200 w-full ${
                  currentView === "chat" && selectedChatId === null
                    ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                    : "hover:bg-white/10"
                }`}
              >
                <FaPlus /> New Chat
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4">
              <div className="space-y-2">
                {chats.map(chat => (
                  <button
                    key={chat.id}
                    onClick={() => selectChat(chat.id)}
                    className={`flex items-center justify-between w-full p-3 rounded-lg transition-all duration-200 group ${
                      selectedChatId === chat.id 
                        ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                        : "hover:bg-white/10"
                    }`}
                  >
                    <span className="truncate">{chat.title}</span>
                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          const newTitle = prompt('Enter new title:', chat.title);
                          if (newTitle) renameChat(chat.id, newTitle);
                        }}
                        className="p-1 rounded-full hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FaEdit className="text-sm" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                        className="p-1 rounded-full hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FaTrash className="text-sm text-red-400" />
                      </button>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 space-y-2 border-t border-white/10">
              <button
                onClick={() => setCurrentView("memories")} 
                className={`flex items-center gap-2 p-3 rounded-lg transition-all duration-200 w-full ${
                  currentView === "memories" 
                    ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                    : "hover:bg-white/10"
                }`}
              >
                <FaHistory /> Memories
              </button>
              <button
                onClick={() => setCurrentView("search")} 
                className={`flex items-center gap-2 p-3 rounded-lg transition-all duration-200 w-full ${
                  currentView === "search" 
                    ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                    : "hover:bg-white/10"
                }`}
              >
                <FaSearch /> Semantic Search
              </button>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 relative">
          <div className="absolute inset-0 overflow-y-auto">
            {/* Chat UI */}
            {currentView === "chat" && selectedChat && (
              <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto">
                  <ChatArea messages={messages} isTyping={isTyping} />
                </div>
                <div className="sticky bottom-0 border-t border-white/10 bg-gray-900/95 backdrop-blur-sm">
                  <ChatInput onSendMessage={sendMessage} chatMessage={chatMessage} setChatMessage={setChatMessage} />
                </div>
              </div>
            )}

            {/* Memories UI */}
            {currentView === "memories" && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Your Memories</h2>
                  <button 
                    onClick={() => {
                      setShowMemoryModal(true);
                      setEditingMemory(null);
                    }}
                    className="bg-gradient-to-r from-blue-600 to-purple-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg hover:from-blue-500 hover:to-purple-600 transition-all duration-200"
                  >
                    Add Memory
                  </button>
                </div>
                {memoriesLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {memoriesData?.map((memory: Memory) => (
                      <MemoryCard
                        key={memory.id}
                        memory={memory}
                        onEdit={handleEditMemory}
                        onDelete={handleDeleteMemory}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Semantic Search UI */}
            {currentView === "search" && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Semantic Search</h2>
                <form onSubmit={(e) => { e.preventDefault(); handleSemanticSearch(); }} className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ask a question (e.g., What do I know about startups?)"
                    className="flex-1 p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    type="submit"
                    disabled={searchMutation.status === 'pending'}
                    className="bg-gradient-to-r from-blue-600 to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200 font-medium shadow-lg disabled:opacity-50"
                  >
                    {searchMutation.status === 'pending' ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      'Search'
                    )}
                  </button>
                </form>
                {aiAnswer && (
                  <div className="bg-white/10 rounded-lg p-4 border border-white/10 mb-4">
                    <div className="font-semibold mb-2">AI Answer:</div>
                    <div className="text-gray-200">{aiAnswer}</div>
                  </div>
                )}
                {references.length > 0 && (
                  <div className="bg-white/10 rounded-lg p-4 border border-white/10 mb-4">
                    <div className="font-semibold mb-2">References:</div>
                    <ul className="list-disc ml-6 text-xs text-blue-200">
                      {references.map((ref) => (
                        <li key={ref.id}>{ref.title} - &quot;{ref.content.substring(0, 50)}...&quot;</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Notifications UI */}
            {currentView === "notifications" && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Notifications</h2>
                  <div className="space-y-4">
                  <div className="bg-blue-600/20 border-l-4 border-blue-500 p-4 rounded-lg flex items-center gap-3">
                    <FaBell className="text-blue-400" />
                          <div>
                        <div className="font-semibold">Memory added successfully!</div>
                        <div className="text-xs text-gray-300">Just now</div>
                          </div>
                    </div>
                    <div className="bg-purple-600/20 border-l-4 border-purple-500 p-4 rounded-lg flex items-center gap-3">
                      <FaBell className="text-purple-400" />
                      <div>
                        <div className="font-semibold">Reminder set for tomorrow.</div>
                        <div className="text-xs text-gray-300">2 min ago</div>
                      </div>
                    </div>
                  </div>
              </div>
            )}

            {/* PDF Upload UI */}
            {currentView === "upload" && (
              <div className="p-6">
                <div className="max-w-lg mx-auto bg-white/10 rounded-lg p-8 border border-white/10 shadow-lg">
                  <h2 className="text-2xl font-bold mb-4">Upload PDF & Extract Memories</h2>
                  <div className="border-2 border-dashed border-white/10 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <label
                      htmlFor="pdf-upload"
                      className="cursor-pointer text-blue-400 hover:text-blue-300"
                    >
                      Choose PDF file or drag and drop
                    </label>
                  </div>
                  <button
                    onClick={() => selectedFile && handleFileUpload(selectedFile)}
                    disabled={!selectedFile}
                    className="mt-6 w-full bg-gradient-to-r from-blue-600 to-purple-700 text-white px-4 py-3 rounded-lg font-medium shadow-lg disabled:opacity-50"
                  >
                    Upload & Extract
                  </button>
                  <div className="mt-4 text-xs text-gray-400">
                    Supported: PDF only. Extracted text will be chunked and added as memories.
                  </div>
                </div>
              </div>
            )}

            {/* Visualization UI */}
            {currentView === "visualize" && (
              <div className="p-6">
                <div className="max-w-3xl mx-auto bg-white/10 rounded-lg p-8 border border-white/10 shadow-lg">
                  <h2 className="text-2xl font-bold mb-4">Memory Clusters Visualization</h2>
                  <div className="h-64 flex items-center justify-center bg-white/5 rounded-lg border border-white/10">
                    <span className="text-gray-400">[Visualization of memory clusters will appear here]</span>
                  </div>
                  <div className="mt-4 text-xs text-gray-400">
                    Visualize your memories by topic, time, or embedding clusters.
                  </div>
                </div>
              </div>
            )}

            {/* Reminders UI */}
            {currentView === "reminders" && (
              <div className="p-6">
                <div className="max-w-lg mx-auto bg-white/10 rounded-lg p-8 border border-white/10 shadow-lg">
                  <h2 className="text-2xl font-bold mb-4">Reminders</h2>
                  <form onSubmit={handleAddReminder} className="space-y-4 mb-6">
                    <input
                      type="text"
                      value={newReminder.title}
                      onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                      placeholder="Reminder title"
                      className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
                    />
                    <textarea
                      value={newReminder.details}
                      onChange={(e) => setNewReminder({ ...newReminder, details: e.target.value })}
                      placeholder="Reminder details"
                      rows={2}
                      className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
                    ></textarea>
                    <input
                      type="datetime-local"
                      value={newReminder.datetime}
                      onChange={(e) => setNewReminder({ ...newReminder, datetime: e.target.value })}
                      className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
                    />
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-700 text-white px-4 py-3 rounded-lg font-medium shadow-lg hover:from-blue-500 hover:to-purple-600 transition-all duration-200"
                    >
                      Set Reminder
                    </button>
                  </form>
                  <div>
                    <h3 className="font-semibold mb-2">Upcoming Reminders</h3>
                    <div className="bg-white/5 rounded-lg p-3 text-sm text-gray-200 mb-2">
                      {reminders.length === 0 ? "No reminders yet." : reminders.map(r => <div key={r.id}>{r.title} at {new Date(r.datetime).toLocaleString()}</div>)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <MemoryModal
        isOpen={showMemoryModal}
        onClose={() => {
          setShowMemoryModal(false);
          setEditingMemory(null);
        }}
        onSubmit={(data) => {
          if (editingMemory) {
            handleUpdateMemory(data);
          } else {
            handleAddMemory(data);
          }
        }}
        initialMemory={editingMemory || undefined}
      />

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/[0.02] backdrop-blur-md p-6 rounded-lg shadow-lg w-full max-w-md border border-white/10">
            <h2 className="text-xl font-bold mb-4 text-white">Upload PDF</h2>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-white/10 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="pdf-upload-modal"
                />
                <label
                  htmlFor="pdf-upload-modal"
                  className="cursor-pointer text-blue-400 hover:text-blue-300"
                >
                  Choose PDF file or drag and drop
                </label>
              </div>
              <button
                onClick={() => selectedFile && handleFileUpload(selectedFile)}
                disabled={!selectedFile}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-500 hover:to-purple-600 text-white px-4 py-3 rounded-lg transition-all duration-200 font-medium shadow-lg disabled:opacity-50"
              >
                Upload and Extract
              </button>
            </div>
            <button
              className="mt-4 w-full bg-white/[0.05] hover:bg-white/[0.1] text-white px-4 py-3 rounded-lg transition-all duration-200 font-medium border border-white/10"
              onClick={() => setShowUploadModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showVisualizationModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/[0.02] backdrop-blur-md p-6 rounded-lg shadow-lg w-full max-w-4xl border border-white/10">
            <h2 className="text-xl font-bold mb-4 text-white">Memory Clusters</h2>
            <div className="h-[500px] bg-white/[0.05] rounded-lg border border-white/10 p-4">
              <p className="text-gray-400 text-center">Memory cluster visualization coming soon...</p>
            </div>
            <button
              className="mt-4 w-full bg-white/[0.05] hover:bg-white/[0.1] text-white px-4 py-3 rounded-lg transition-all duration-200 font-medium border border-white/10"
              onClick={() => setShowVisualizationModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showReminderModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/[0.02] backdrop-blur-md p-6 rounded-lg shadow-lg w-full max-w-md border border-white/10">
            <h2 className="text-xl font-bold mb-4 text-white">Add Reminder</h2>
            <form onSubmit={handleAddReminder} className="space-y-4">
              <input
                type="text"
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                placeholder="Reminder title"
                className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
              />
              <textarea
                value={newReminder.details}
                onChange={(e) => setNewReminder({ ...newReminder, details: e.target.value })}
                placeholder="Reminder details"
                rows={3}
                className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
              ></textarea>
              <input
                type="datetime-local"
                value={newReminder.datetime}
                onChange={(e) => setNewReminder({ ...newReminder, datetime: e.target.value })}
                className="w-full p-3 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200"
              />
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-700 text-white px-4 py-3 rounded-lg transition-all duration-200 font-medium shadow-lg"
              >
                Set Reminder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 