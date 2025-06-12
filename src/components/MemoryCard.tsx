import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { FaEdit, FaTrash, FaBrain } from 'react-icons/fa';

interface Memory {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface MemoryCardProps {
  memory: Memory;
  onEdit: (memory: Memory) => void;
  onDelete: (id: string) => void;
  theme: 'dark' | 'light';
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onEdit, onDelete, theme }) => {
  return (
    <div 
      onClick={() => onEdit(memory)}
      className={`p-4 rounded-lg cursor-pointer transition-all duration-200 hover:scale-[1.02] ${theme === 'dark' ? 'bg-white/[0.05] hover:bg-white/[0.08]' : 'bg-white hover:bg-gray-50'} border ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} shadow-sm`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-50'}`}>
          <FaBrain className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate`}>
            {memory.title}
          </h3>
          <p className={`mt-1 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} line-clamp-2`}>
            {memory.content}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              {new Date(memory.createdAt).toLocaleDateString()}
            </span>
            <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>•</span>
            <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              {memory.tags.join(', ')}
            </span>
          </div>
        </div>
      </div>
      <CardFooter className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(memory.id);
          }}
          className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border-red-600/30"
        >
          <FaTrash className="mr-2" /> Delete
        </Button>
      </CardFooter>
    </div>
  );
};

export default MemoryCard; 