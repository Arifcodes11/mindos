import React from 'react';
import Sidebar from '@/components/Sidebar';
import ChatArea from '@/components/ChatArea';
import ChatInput from '@/components/ChatInput';

const Dashboard: React.FC = () => {
  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white">
      <Sidebar />
      <div className="flex flex-col flex-1 h-full">
        <ChatArea />
        <ChatInput />
      </div>
    </div>
  );
};

export default Dashboard; 