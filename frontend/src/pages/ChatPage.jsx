import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Bot, User, Loader } from 'lucide-react';
import axios from 'axios';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [model, setModel] = useState('models/gemini-2.5-flash');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Create new chat on component mount
    createNewChat();
  }, []);

  const createNewChat = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        `${API_URL}/chat`,
        {
          title: 'New Chat',
          model: model
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      console.log('Chat created:', response.data.data._id);
      setChatId(response.data.data._id);
      setMessages([]);
    } catch (error) {
      console.error('Error creating chat:', error);
      // Set a temporary chatId to allow typing even if creation fails
      setChatId('temp-' + Date.now());
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to UI immediately
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Create chat if it doesn't exist or is temporary
      let currentChatId = chatId;
      if (!chatId || chatId.startsWith('temp-')) {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const token = localStorage.getItem('token');
        
        const createResponse = await axios.post(
          `${API_URL}/chat`,
          {
            title: userMessage.substring(0, 50) + (userMessage.length > 50 ? '...' : ''),
            model: model
          },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        currentChatId = createResponse.data.data._id;
        setChatId(currentChatId);
      }

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        `${API_URL}/chat/${currentChatId}/message`,
        { message: userMessage },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      console.log('Full response:', response);
      console.log('Response data:', response.data);
      console.log('Response data.data:', response.data?.data);
      console.log('Message:', response.data?.data?.message);

      // Add AI response to messages
      // Backend returns { success: true, data: { message: string, chat: ChatHistory } }
      if (response.data?.data?.message) {
        setMessages(prev => {
          const newMessages = [...(prev || []), {
            role: 'assistant',
            content: response.data.data.message
          }];
          console.log('Updated messages:', newMessages);
          return newMessages;
        });
      } else {
        console.error('Invalid response structure:', response.data);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Check if we got a response with data even though there was an error
      if (error.response?.data?.data?.message) {
        setMessages(prev => [...(prev || []), {
          role: 'assistant',
          content: error.response.data.data.message
        }]);
        return; // Don't show error message if we got the response
      }
      
      // Get error message from backend response or use default
      const errorMessage = error.response?.data?.message || 
        error.message ||
        'Sorry, I encountered an error. Please try again.';
      
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `❌ Error: ${errorMessage}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Chat</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Powered by Google Gemini</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                createNewChat();
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="models/gemini-2.5-flash">Gemini 2.5 Flash (Fastest)</option>
              <option value="models/gemini-2.5-pro">Gemini 2.5 Pro (Most Capable)</option>
              <option value="models/gemini-2.0-flash">Gemini 2.0 Flash</option>
              <option value="models/gemini-flash-latest">Gemini Flash Latest</option>
              <option value="models/gemini-pro-latest">Gemini Pro Latest</option>
            </select>
            <button
              onClick={createNewChat}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              New Chat
            </button>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 overflow-y-auto mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <Bot className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Start a conversation</h3>
            <p className="text-gray-600 dark:text-gray-400">Ask me anything about technology, programming, or any topic!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                )}
                <div
                  className={`max-w-3xl rounded-lg p-4 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                  <Loader className="w-5 h-5 text-gray-600 dark:text-gray-300 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={sendMessage} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={loading}
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 dark:disabled:bg-gray-600"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            <Send className="w-5 h-5" />
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatPage;
