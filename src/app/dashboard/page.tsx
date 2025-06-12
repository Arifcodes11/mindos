"use client";
import React, { useEffect, useState } from 'react';
import Sidebar, { Chat } from '@/components/Sidebar';
import ChatArea from '@/components/ChatArea';
import ChatInput from '@/components/ChatInput';
import { v4 as uuidv4 } from 'uuid';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FaBell, FaSignOutAlt, FaUpload, FaChartPie, FaRegClock, FaBars, FaTimes, FaCamera, FaUserCircle, FaEnvelope, FaCalendarAlt, FaCog, FaSun, FaMoon } from "react-icons/fa";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import MemoryModal from '@/components/MemoryModal';
import MemoryCard from '@/components/MemoryCard';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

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

interface MemoryCluster {
  id: string;
  title: string;
  memories: Memory[];
  color: string;
}

const DEFAULT_AVATARS = [
  '/avatars/avatar-1.svg',
  '/avatars/avatar-2.svg',
  '/avatars/avatar-3.svg',
  '/avatars/avatar-4.svg',
  '/avatars/avatar-5.svg',
];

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
  const router = useRouter();
  const [chats, setChats] = useState<ChatWithMessages[]>(getInitialChats());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<DashboardView>('chat');
  const [chatMessage, setChatMessage] = useState('');
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVisualizationModal, setShowVisualizationModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showDashboardSettings, setShowDashboardSettings] = useState(false);
  
  // Memory states
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  
  // Reminder states
  const [reminders] = useState<Reminder[]>([]);
  const [newReminder, setNewReminder] = useState({ title: "", details: "", datetime: "" });
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [references, setReferences] = useState<Memory[]>([]);
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // User profile state
  const [userProfile, setUserProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    memberSince: 'January 2023',
    avatar: DEFAULT_AVATARS[0],
    role: 'Premium Member',
    lastActive: '2 hours ago',
    totalMemories: 156,
    totalChats: 48,
    storageUsed: '2.4 GB',
    storageLimit: '10 GB',
    settings: {
      theme: 'dark' as 'dark' | 'light',
      notifications: true,
      emailNotifications: true,
      autoSave: true,
      language: 'en',
      fontSize: 'medium'
    }
  });

  // Queries
  const { data: memoriesData, isLoading: memoriesLoading } = useQuery({
    queryKey: ['memories'],
    queryFn: fetchMemories,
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
    onError: () => {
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
      setEditingMemory(null);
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
  const newChat = () => {
    const newId = uuidv4();
    const newChat: ChatWithMessages = {
      id: newId,
      title: 'New Chat',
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
      toast.error('Please enter a search query.');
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

  const handleLogout = () => {
    toast.success('Logging out...');
    router.push('/login');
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
      console.error('Upload error:', error);
      toast.error('Upload failed. Please try again.');
    }
  };

  const handleVisualizeMemories = async () => {
    try {
      const response = await fetch('/api/memories/visualize');
      if (!response.ok) throw new Error('Failed to fetch visualization data');
      const data = await response.json();
      // Removed: const [memoryClusters, setMemoryClusters] = useState<MemoryCluster[]>([]);
      setShowVisualizationModal(true);
    } catch (error) {
      console.error('Visualization error:', error);
      toast.error('Failed to load visualization');
    }
  };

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

  // Handle avatar change
  const handleAvatarChange = (newAvatar: string) => {
    setUserProfile(prev => ({
      ...prev,
      avatar: newAvatar
    }));
    toast.success('Avatar updated successfully');
  };

  // Handle settings change
  type SettingValue = string | boolean;
  const handleSettingsChange = (setting: string, value: SettingValue) => {
    setUserProfile(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [setting]: value
      }
    }));
    toast.success('Settings updated successfully');
  };

  // Handle theme toggle
  const toggleTheme = () => {
    const newTheme = userProfile.settings.theme === 'dark' ? 'light' : 'dark';
    handleSettingsChange('theme', newTheme);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className={`fixed inset-0 w-full h-full ${userProfile.settings.theme === 'dark' ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900' : 'bg-gradient-to-br from-gray-100 via-white to-gray-100'} text-${userProfile.settings.theme === 'dark' ? 'white' : 'gray-900'} font-spaceGrotesk`}>
      {/* Animated background orb */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className={`absolute left-1/2 top-1/3 w-[600px] h-[600px] bg-gradient-to-br from-blue-600 via-purple-700 to-pink-500 opacity-${userProfile.settings.theme === 'dark' ? '30' : '10'} rounded-full blur-3xl animate-pulse -translate-x-1/2`} />
      </div>

      {/* Top Bar */}
      <div className={`relative z-10 flex items-center justify-between px-6 py-4 ${userProfile.settings.theme === 'dark' ? 'bg-white/5' : 'bg-white/80'} backdrop-blur-md border-b ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className={`md:hidden p-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} transition-all duration-200`}
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            MindOS
          </span>
        </div>
        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} transition-all duration-200`}
            title={userProfile.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {userProfile.settings.theme === 'dark' ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-gray-700" />}
          </button>

          {/* Dashboard Settings Button */}
          <button
            onClick={() => setShowDashboardSettings(true)}
            className={`p-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} transition-all duration-200`}
            title="Dashboard Settings"
          >
            <FaCog />
          </button>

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
              <div className="relative group">
                <Avatar className={`cursor-pointer h-10 w-10 border-2 ${userProfile.settings.theme === 'dark' ? 'border-white/10 hover:border-white/20' : 'border-gray-200 hover:border-gray-300'} transition-all duration-200`}>
                  <AvatarImage 
                    src={userProfile.avatar} 
                    alt={userProfile.name}
                    className="object-cover"
                  />
                  <AvatarFallback className={`${userProfile.settings.theme === 'dark' ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-gradient-to-br from-blue-400 to-purple-500'} text-white font-bold`}>
                    {userProfile.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className={`absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${userProfile.settings.theme === 'dark' ? 'bg-black/50' : 'bg-gray-900/50'} rounded-full`}>
                  <FaCamera className="text-white text-sm" />
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={`${userProfile.settings.theme === 'dark' ? 'bg-white/10' : 'bg-white'} backdrop-blur-md border ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'} text-${userProfile.settings.theme === 'dark' ? 'white' : 'gray-900'} rounded-lg p-2 w-80`}>
              {/* Profile Header */}
              <div className={`px-2 py-3 border-b ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
                <div className="flex items-center gap-3">
                  <Avatar className={`h-12 w-12 border-2 ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
                    <AvatarImage src={userProfile.avatar} alt={userProfile.name} />
                    <AvatarFallback className={`${userProfile.settings.theme === 'dark' ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-gradient-to-br from-blue-400 to-purple-500'} text-white font-bold`}>
                      {userProfile.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className={`font-semibold ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{userProfile.name}</div>
                    <div className={`text-xs ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{userProfile.role}</div>
                  </div>
                </div>
              </div>

              {/* Profile Stats */}
              <div className={`px-2 py-2 border-b ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className={`p-2 ${userProfile.settings.theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'} rounded-lg`}>
                    <div className={`text-sm font-semibold ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{userProfile.totalMemories}</div>
                    <div className={`text-xs ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Memories</div>
                  </div>
                  <div className={`p-2 ${userProfile.settings.theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'} rounded-lg`}>
                    <div className={`text-sm font-semibold ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{userProfile.totalChats}</div>
                    <div className={`text-xs ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Chats</div>
                  </div>
                  <div className={`p-2 ${userProfile.settings.theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'} rounded-lg`}>
                    <div className={`text-sm font-semibold ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{userProfile.storageUsed}</div>
                    <div className={`text-xs ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Storage</div>
                  </div>
                </div>
              </div>

              {/* Profile Details */}
              <div className="px-2 py-2 space-y-2">
                <div className={`flex items-center gap-2 text-sm ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  <FaEnvelope className={userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
                  <span>{userProfile.email}</span>
                </div>
                <div className={`flex items-center gap-2 text-sm ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  <FaCalendarAlt className={userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
                  <span>Member since {userProfile.memberSince}</span>
                </div>
                <div className={`flex items-center gap-2 text-sm ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  <FaUserCircle className={userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
                  <span>Last active {userProfile.lastActive}</span>
                </div>
              </div>

              {/* Storage Progress */}
              <div className={`px-2 py-2 border-t ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
                <div className={`flex justify-between text-xs mb-1 ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <span>Storage Usage</span>
                  <span>{userProfile.storageUsed} / {userProfile.storageLimit}</span>
                </div>
                <div className={`h-1.5 ${userProfile.settings.theme === 'dark' ? 'bg-white/10' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                    style={{ width: `${(parseFloat(userProfile.storageUsed) / parseFloat(userProfile.storageLimit)) * 100}%` }}
                  />
                </div>
              </div>

              {/* Avatar Selection */}
              <div className={`px-2 py-2 border-t ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
                <div className={`text-xs ${userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-2`}>Choose Avatar</div>
                <div className="grid grid-cols-5 gap-2">
                  {DEFAULT_AVATARS.map((avatar, index) => (
                    <button
                      key={index}
                      onClick={() => handleAvatarChange(avatar)}
                      className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all duration-200 ${
                        userProfile.avatar === avatar 
                          ? 'border-blue-500 scale-110' 
                          : userProfile.settings.theme === 'dark' 
                            ? 'border-transparent hover:border-blue-500' 
                            : 'border-transparent hover:border-blue-500'
                      }`}
                    >
                      <Image 
                        src={avatar} 
                        alt={`Avatar ${index + 1}`} 
                        width={32} 
                        height={32} 
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className={`px-2 py-2 border-t ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'} space-y-1`}>
                <button
                  onClick={() => setShowDashboardSettings(true)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md ${userProfile.settings.theme === 'dark' ? 'hover:bg-white/20' : 'hover:bg-gray-100'} transition-colors text-sm`}
                >
                  <FaCog className={userProfile.settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md ${userProfile.settings.theme === 'dark' ? 'hover:bg-white/20' : 'hover:bg-gray-100'} transition-colors text-sm text-red-400`}
                >
                  <FaSignOutAlt /> Sign Out
                </button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-72px)]">
        {/* Sidebar */}
        <Sidebar
          chats={chats}
          selectedChatId={selectedChatId}
          onSelectChat={selectChat}
          onNewChat={newChat}
          onDeleteChat={deleteChat}
          onRenameChat={renameChat}
          currentView={currentView}
          onViewChange={setCurrentView}
          theme={userProfile.settings.theme}
        />

        {/* Content Area */}
        <main className="flex-1 relative">
          <div className="absolute inset-0 overflow-y-auto">
            {/* Chat UI */}
            {currentView === "chat" && selectedChat && (
              <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto">
                  <ChatArea 
                    messages={messages} 
                    isTyping={isTyping} 
                    theme={userProfile.settings.theme}
                  />
                </div>
                <div className={`sticky bottom-0 border-t ${userProfile.settings.theme === 'dark' ? 'border-white/10 bg-gray-900/95' : 'border-gray-200 bg-white/95'} backdrop-blur-sm`}>
                  <ChatInput 
                    onSendMessage={sendMessage} 
                    chatMessage={chatMessage} 
                    setChatMessage={setChatMessage}
                    theme={userProfile.settings.theme}
                  />
                </div>
              </div>
            )}

            {/* Memories UI */}
            {currentView === "memories" && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className={`text-2xl font-bold ${userProfile.settings.theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Your Memories</h2>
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
                        theme={userProfile.settings.theme}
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

      {/* Dashboard Settings Modal */}
      {showDashboardSettings && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${userProfile.settings.theme === 'dark' ? 'bg-white/[0.02]' : 'bg-white'} backdrop-blur-md p-6 rounded-lg shadow-lg w-full max-w-2xl border ${userProfile.settings.theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Dashboard Settings</h2>
              <button
                onClick={() => setShowDashboardSettings(false)}
                className={`p-2 ${userProfile.settings.theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-gray-100'} rounded-lg transition-colors`}
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Layout Settings */}
              <div className="space-y-2">
                <h3 className="font-semibold">Layout</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sidebarOpen}
                      onChange={(e) => setSidebarOpen(e.target.checked)}
                      className={`rounded ${userProfile.settings.theme === 'dark' ? 'border-white/20 bg-white/10' : 'border-gray-300 bg-gray-100'}`}
                    />
                    <span>Show Sidebar by Default</span>
                  </label>
                </div>
              </div>

              {/* Display Settings */}
              <div className="space-y-2">
                <h3 className="font-semibold">Display</h3>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-sm text-gray-400">Chat Message Density</label>
                    <select
                      value={userProfile.settings.fontSize}
                      onChange={(e) => handleSettingsChange('fontSize', e.target.value)}
                      className={`w-full p-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 border-white/10' : 'bg-gray-100 border-gray-200'} border focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                    >
                      <option value="compact">Compact</option>
                      <option value="comfortable">Comfortable</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-gray-400">Default View</label>
                    <select
                      value={currentView}
                      onChange={(e) => setCurrentView(e.target.value as DashboardView)}
                      className={`w-full p-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 border-white/10' : 'bg-gray-100 border-gray-200'} border focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                    >
                      <option value="chat">Chat</option>
                      <option value="memories">Memories</option>
                      <option value="search">Search</option>
                      <option value="notifications">Notifications</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Feature Settings */}
              <div className="space-y-2">
                <h3 className="font-semibold">Features</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={userProfile.settings.autoSave}
                      onChange={(e) => handleSettingsChange('autoSave', e.target.checked)}
                      className={`rounded ${userProfile.settings.theme === 'dark' ? 'border-white/20 bg-white/10' : 'border-gray-300 bg-gray-100'}`}
                    />
                    <span>Auto-save Chat History</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={userProfile.settings.notifications}
                      onChange={(e) => handleSettingsChange('notifications', e.target.checked)}
                      className={`rounded ${userProfile.settings.theme === 'dark' ? 'border-white/20 bg-white/10' : 'border-gray-300 bg-gray-100'}`}
                    />
                    <span>Enable Desktop Notifications</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowDashboardSettings(false)}
                className={`px-4 py-2 rounded-lg ${userProfile.settings.theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // TODO: Save dashboard settings to backend
                  setShowDashboardSettings(false);
                  toast.success('Dashboard settings saved successfully');
                }}
                className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition-colors text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 