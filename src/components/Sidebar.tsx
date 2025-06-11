"use client";

import React, { useState } from 'react';
import { FaPlus, FaSearch, FaHistory, FaBell, FaUser, FaSignOutAlt, FaUpload, FaChartPie, FaRegClock, FaEdit, FaTrash } from "react-icons/fa";
import { Message } from './ChatArea'; // Import Message from ChatArea.tsx

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

interface SidebarProps {
  chats: Chat[];
  selectedChatId: string | null;
  onNewChat: (title?: string) => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onToggleSidebar?: () => void;
  currentView: "chat" | "memories" | "search" | "notifications" | "upload" | "visualize" | "reminders";
  onViewChange: (view: "chat" | "memories" | "search" | "notifications" | "upload" | "visualize" | "reminders") => void;
  sidebarOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  chats,
  selectedChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onToggleSidebar,
  currentView,
  onViewChange,
  sidebarOpen,
}) => {
  const [isCreatingNewChat, setIsCreatingNewChat] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');

  const handleCreate = () => {
    onNewChat(newChatTitle.trim() || undefined);
    setNewChatTitle('');
    setIsCreatingNewChat(false);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white font-spaceGrotesk relative">
      {/* Animated background orb */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute left-1/2 top-1/3 w-[600px] h-[600px] bg-gradient-to-br from-blue-600 via-purple-700 to-pink-500 opacity-30 rounded-full blur-3xl animate-pulse -translate-x-1/2" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 bg-white/5 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4">
          <button onClick={onToggleSidebar} className="md:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20">
            <FaPlus />
          </button>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Second Brain</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => onViewChange("upload")} className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="Upload PDF"><FaUpload /></button>
          <button onClick={() => onViewChange("visualize")} className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="Visualize Memories"><FaChartPie /></button>
          <button onClick={() => onViewChange("reminders")} className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="Reminders"><FaRegClock /></button>
          <button onClick={() => onViewChange("notifications")} className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="Notifications"><FaBell /></button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">U</div>
          <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="Sign Out"><FaSignOutAlt /></button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-72px)]">
        {/* Sidebar */}
        <aside className={`z-20 bg-white/10 backdrop-blur-md border-r border-white/10 w-64 p-6 flex flex-col gap-4 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-64'} md:translate-x-0`}>
          <button onClick={() => onViewChange("chat")} className={`flex items-center gap-2 p-3 rounded-lg ${currentView==="chat" ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" : "hover:bg-white/10"}`}><FaPlus /> Chat</button>
          <button onClick={() => onViewChange("memories")} className={`flex items-center gap-2 p-3 rounded-lg ${currentView==="memories" ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" : "hover:bg-white/10"}`}><FaHistory /> Memories</button>
          <button onClick={() => onViewChange("search")} className={`flex items-center gap-2 p-3 rounded-lg ${currentView==="search" ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" : "hover:bg-white/10"}`}><FaSearch /> Semantic Search</button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto z-10">
          {/* Chat List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {chats.length === 0 && <div className="text-gray-400 text-center mt-8">No conversations</div>}
            {chats.map((chat) => (
              <div key={chat.id} className={`flex items-center group rounded ${selectedChatId === chat.id ? 'bg-gray-800' : ''}`}>
                <button
                  className={`flex-1 text-left px-3 py-2 truncate ${selectedChatId === chat.id ? 'font-bold' : ''}`}
                  onClick={() => onSelectChat(chat.id)}
                >
                  {chat.title}
                </button>
                <button
                  className="text-xs text-gray-400 hover:text-gray-300 px-2 [font-family:\'Space_Grotesk\']"
                  onClick={() => {
                    const newTitle = prompt('Rename chat', chat.title);
                    if (newTitle) onRenameChat(chat.id, newTitle);
                  }}
                  title="Rename"
                >
                  <FaEdit />
                </button>
                <button
                  className="text-xs text-red-400 hover:text-red-300 px-2 [font-family:\'Space_Grotesk\']"
                  onClick={() => onDeleteChat(chat.id)}
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>

          {/* User/Settings/Profile */}
          <div className="p-4 border-t border-gray-800 flex flex-col gap-2">
            <button className="w-full py-2 px-4 bg-gray-800 rounded hover:bg-gray-700 transition font-semibold [font-family:\'Space_Grotesk\']">Upgrade</button>
            <button className="w-full py-2 px-4 bg-gray-800 rounded hover:bg-gray-700 transition font-semibold [font-family:\'Space_Grotesk\']">Settings</button>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-8 h-8 rounded-full bg-gray-700" />
              <span className="truncate [font-family:\'Space_Grotesk\']">User Name</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Sidebar; 