'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { v4 as uuid } from 'uuid';

type Memory = {
  id: string;
  title?: string;
  content: string;
  tags: string[];
  createdAt: string;
};

// 🧠 Local in-memory mock database
let memoryStore: Memory[] = [];

export default function DashboardPage() {
  const queryClient = useQueryClient();

  // 🔍 Fetch mock memories
  const { data, isLoading } = useQuery<Memory[]>({
    queryKey: ['memories'],
    queryFn: async () => {
      await new Promise((res) => setTimeout(res, 200)); // Simulate latency
      return [...memoryStore];
    },
  });

  // ➕ Add memory
  const addMemory = useMutation({
    mutationFn: async (newMemory: Omit<Memory, 'id' | 'createdAt'>) => {
      await new Promise((res) => setTimeout(res, 200));
      const memory: Memory = {
        ...newMemory,
        id: uuid(),
        createdAt: new Date().toISOString(),
      };
      memoryStore = [memory, ...memoryStore];
      return memory;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
    },
  });

  // 🧾 Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    addMemory.mutate({
      title,
      content,
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    });

    setTitle('');
    setContent('');
    setTags('');
  };

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">🧠 My Memories</h1>

      {/* ➕ Add Memory Form */}
      <form onSubmit={handleSubmit} className="space-y-3 bg-white shadow p-4 rounded-xl border">
        <input
          type="text"
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <textarea
          placeholder="Write your memory..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-2 border rounded"
          rows={4}
        />
        <input
          type="text"
          placeholder="Tags (comma separated)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Memory
        </button>
      </form>

      {/* 🧠 Memory List */}
      {isLoading ? (
        <p>Loading...</p>
      ) : data?.length === 0 ? (
        <p className="text-gray-500">No memories yet. Add one above!</p>
      ) : (
        <div className="space-y-4">
          {(data ?? []).map((memory) => (
            <div
              key={memory.id}
              className="bg-white p-4 shadow rounded-xl border"
            >
              <h3 className="font-semibold text-lg mb-1">{memory.title || 'Untitled'}</h3>
              <p>{memory.content}</p>
              <div className="text-sm text-gray-400 mt-2">
                {new Date(memory.createdAt).toLocaleString()}
              </div>
              <div className="flex gap-2 mt-2 flex-wrap">
                {memory.tags.map((tag) => (
                  <span key={tag} className="bg-blue-100 text-blue-700 px-2 py-0.5 text-xs rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
