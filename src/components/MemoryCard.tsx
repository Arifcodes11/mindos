import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface Memory {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

interface MemoryCardProps {
  memory: Memory;
  onEdit: (memory: Memory) => void;
  onDelete: (id: string) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onEdit, onDelete }) => {
  return (
    <Card className="bg-white/10 border-white/10">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{memory.title}</CardTitle>
        <p className="text-sm text-gray-400">
          {formatDistanceToNow(new Date(memory.createdAt), { addSuffix: true })}
        </p>
      </CardHeader>
      <CardContent>
        <p className="text-gray-300 text-sm line-clamp-3">{memory.content}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {memory.tags.map((tag) => (
            <span
              key={tag}
              className="bg-blue-600/30 text-blue-200 px-2 py-1 rounded text-xs"
            >
              #{tag}
            </span>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(memory)}
          className="text-blue-400 hover:text-blue-300"
        >
          Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(memory.id)}
          className="text-red-400 hover:text-red-300"
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MemoryCard; 