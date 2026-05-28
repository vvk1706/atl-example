import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { conversationsApi } from '../services/api';
import { Conversation } from '../types';

export default function ConversationDetail() {
  const { id } = useParams<{ id: string }>();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadConversation(id);
  }, [id]);

  const loadConversation = async (conversationId: string) => {
    try {
      const response = await conversationsApi.getById(conversationId);
      setConversation(response.data);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!conversation) return <div>Conversation not found</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{conversation.title || 'Untitled Conversation'}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <p className="text-sm text-gray-600">Messages</p>
          <p className="text-2xl font-bold">{conversation.messageCount}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Total Tokens</p>
          <p className="text-2xl font-bold">{conversation.totalTokens.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Total Cost</p>
          <p className="text-2xl font-bold">${conversation.totalCost.toFixed(4)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Duration</p>
          <p className="text-2xl font-bold">{Math.round(conversation.totalDurationMs / 1000)}s</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Messages</h2>
        <div className="space-y-4">
          {conversation.messages?.map((message) => (
            <div key={message.id} className="border-l-4 border-primary-500 pl-4 py-2">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold capitalize">{message.role}</span>
                <span className="text-sm text-gray-500">{message.model}</span>
              </div>
              <p className="text-gray-700 mb-2">{message.content}</p>
              <div className="flex gap-4 text-sm text-gray-600">
                <span>Tokens: {message.totalTokens}</span>
                <span>Cost: ${message.cost.toFixed(4)}</span>
                <span>Time: {message.responseTimeMs}ms</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Made with Bob
