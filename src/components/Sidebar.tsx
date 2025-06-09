"use client";

import React, { useState } from 'react';
import Image from 'next/image';

export interface Chat {
  id: string;
  title: string;
}

interface SidebarProps {
  chats: Chat[];
  selectedChatId: string | null;
  onNewChat: (title?: string) => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  chats,
  selectedChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onToggleSidebar,
  sidebarOpen = true,
}) => {
  const [isCreatingNewChat, setIsCreatingNewChat] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');

  const handleCreate = () => {
    onNewChat(newChatTitle.trim() || undefined);
    setNewChatTitle('');
    setIsCreatingNewChat(false);
  };

  return (
    <aside
      className={`
        flex flex-col h-full w-full bg-gray-900 text-white border-r border-gray-800 transition-transform duration-300 z-20
        md:static md:translate-x-0
        fixed top-0 left-0 md:h-full h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
      style={{ maxWidth: '100vw' }}
    >
      {/* Collapse/close button (desktop only, always at top) */}
      <div className="flex items-center justify-between p-2 md:p-4 border-b border-gray-800">
        <div className="flex-1">
          {!isCreatingNewChat ? (
            <button className="w-full py-2 px-4 bg-gray-800 rounded hover:bg-gray-700 transition font-semibold flex items-center gap-2" onClick={() => setIsCreatingNewChat(true)}>
              <span className="text-lg">+</span> New Chat
            </button>
          ) : (
            <div className="flex flex-col w-full gap-2">
              <input
                className="px-2 py-1 rounded bg-gray-700 text-white focus:outline-none"
                placeholder="Chat name..."
                value={newChatTitle}
                onChange={e => setNewChatTitle(e.target.value)}
                autoFocus
                onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }}
              />
              <div className="flex gap-2">
                <button className="flex-1 px-2 py-1 bg-blue-600 rounded hover:bg-blue-700" onClick={handleCreate}>Create</button>
                <button className="flex-1 px-2 py-1 bg-gray-700 rounded hover:bg-gray-600" onClick={() => { setIsCreatingNewChat(false); setNewChatTitle(''); }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
        {/* Collapse/close button (desktop only) */}
        <button className="ml-2 hidden md:block p-2 rounded hover:bg-gray-800" onClick={onToggleSidebar} aria-label="Collapse sidebar">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {/* Mobile close button (×) */}
        <button className="ml-2 md:hidden" onClick={onToggleSidebar}>
          <span className="text-2xl">×</span>
        </button>
      </div>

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
              className="text-xs text-gray-400 hover:text-red-500 px-2"
              onClick={() => onDeleteChat(chat.id)}
              title="Delete"
            >
              🗑
            </button>
            <button
              className="text-xs text-gray-400 hover:text-blue-400 px-2"
              onClick={() => {
                const newTitle = prompt('Rename chat', chat.title);
                if (newTitle) onRenameChat(chat.id, newTitle);
              }}
              title="Rename"
            >
              ✏️
            </button>
          </div>
        ))}
      </div>

      {/* User/Settings/Profile */}
      <div className="p-4 border-t border-gray-800 flex flex-col gap-2">
        <button className="w-full py-2 px-4 bg-gray-800 rounded hover:bg-gray-700 transition font-semibold">Upgrade</button>
        <button className="w-full py-2 px-4 bg-gray-800 rounded hover:bg-gray-700 transition font-semibold">Settings</button>
        <div className="flex items-center gap-2 mt-2">
          <div className="w-8 h-8 rounded-full bg-gray-700" />
          <span className="truncate">User Name</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar; 