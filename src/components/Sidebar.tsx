"use client";

import React from 'react';
import { FaPlus, FaSearch, FaHistory, FaBell, FaUser, FaSignOutAlt, FaUpload, FaChartPie, FaRegClock, FaEdit, FaTrash } from "react-icons/fa";
import { Message } from './ChatArea';

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

export interface SidebarProps {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  currentView: 'chat' | 'memories' | 'search' | 'notifications' | 'upload' | 'visualize' | 'reminders';
  onViewChange: (view: 'chat' | 'memories' | 'search' | 'notifications' | 'upload' | 'visualize' | 'reminders') => void;
  theme: 'dark' | 'light';
}

const Sidebar: React.FC<SidebarProps> = ({
  chats,
  selectedChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  currentView,
  onViewChange,
  theme
}) => {
  return (
    <div className={`${theme === 'dark' ? 'bg-white/5' : 'bg-white/80'} backdrop-blur-md border-r ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} w-64 flex-shrink-0 ${currentView === 'chat' ? 'block' : 'hidden md:block'}`}>
      <div className="flex flex-col h-full">
        <div className="p-4">
          <button
            onClick={onNewChat}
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
                onClick={() => onSelectChat(chat.id)}
                className={`flex items-center justify-between w-full p-3 rounded-lg transition-all duration-200 group ${
                  selectedChatId === chat.id 
                    ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                    : "hover:bg-white/10"
                }`}
              >
                <span className="truncate">{chat.title}</span>
                <div className="flex gap-2">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onRenameChat(chat.id, 'New Title');
                    }}
                    className="p-1 rounded-full hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                  >
                    <FaEdit className="text-gray-400" />
                  </div>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="p-1 rounded-full hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                  >
                    <FaTrash className="text-gray-400" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 space-y-2 border-t border-white/10">
          <button
            onClick={() => onViewChange("memories")} 
            className={`flex items-center gap-2 p-3 rounded-lg transition-all duration-200 w-full ${
              currentView === "memories" 
                ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white" 
                : "hover:bg-white/10"
            }`}
          >
            <FaHistory /> Memories
          </button>
          <button
            onClick={() => onViewChange("search")} 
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
    </div>
  );
};

export default Sidebar; 