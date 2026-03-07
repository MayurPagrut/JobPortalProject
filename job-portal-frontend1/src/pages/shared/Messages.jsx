import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { messagingAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';
import { MessageSquare, Send, Loader2, User, ArrowLeft } from 'lucide-react';

const Messages = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  // Auto-select conversation passed via navigation state
  useEffect(() => {
    if (location.state?.conversationId && conversations.length > 0) {
      const conv = conversations.find(c => c.id === location.state.conversationId);
      if (conv) setSelectedConv(conv);
    }
  }, [conversations, location.state?.conversationId]);

  useEffect(() => {
    if (selectedConv) {
      loadMessages(selectedConv.id);
      // Poll every 3 seconds
      pollRef.current = setInterval(() => loadMessages(selectedConv.id, true), 3000);
    }
    return () => clearInterval(pollRef.current);
  }, [selectedConv?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const data = await messagingAPI.getConversations();
      setConversations(data.conversations || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingConvs(false);
    }
  };

  const loadMessages = async (convId, silent = false) => {
    if (!silent) setLoadingMsgs(true);
    try {
      const data = await messagingAPI.getMessages(convId);
      setMessages(data.messages || []);
    } catch { /* ignore polling errors */ } finally {
      if (!silent) setLoadingMsgs(false);
    }
  };

  const handleSend = async () => {
    const text = newMsg.trim();
    if (!text || !selectedConv) return;
    setSending(true);
    try {
      await messagingAPI.sendMessage(selectedConv.id, text);
      setNewMsg('');
      await loadMessages(selectedConv.id, true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const timeStr = (d) =>
    new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const dateStr = (d) => new Date(d).toLocaleDateString();

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 h-[calc(100vh-80px)] flex flex-col">
      <h1 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 flex-shrink-0">
        <MessageSquare className="text-primary-600" size={28} />Messages
      </h1>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Conversations List */}
        <div className={`w-full sm:w-72 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-y-auto ${selectedConv ? 'hidden sm:flex flex-col' : 'flex flex-col'}`}>
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Conversations</h2>
          </div>
          {loadingConvs ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gray-400" size={28} /></div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-12 text-gray-400 px-4">
              <MessageSquare size={36} className="mx-auto mb-2" />
              <p className="text-sm">No conversations yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${selectedConv?.id === conv.id ? 'bg-primary-50' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User size={18} className="text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 text-sm truncate">{conv.other_name}</p>
                        {conv.unread_count > 0 && (
                          <span className="bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold flex-shrink-0">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{conv.job_title}</p>
                      {conv.last_message && (
                        <p className="text-xs text-gray-400 truncate mt-0.5">{conv.last_message}</p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message Pane */}
        <div className={`flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col min-h-0 ${!selectedConv ? 'hidden sm:flex' : 'flex'}`}>
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageSquare size={48} className="mx-auto mb-3 text-gray-200" />
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 p-4 border-b border-gray-100">
                <button onClick={() => setSelectedConv(null)} className="sm:hidden p-1 rounded text-gray-500 hover:text-gray-900">
                  <ArrowLeft size={20} />
                </button>
                <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                  <User size={16} className="text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selectedConv.other_name}</p>
                  <p className="text-xs text-gray-500">{selectedConv.job_title}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMsgs ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gray-400" size={28} /></div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-400 py-10 text-sm">No messages yet. Start the conversation!</div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMe = msg.sender_id === user?.id;
                    const showDate = idx === 0 || dateStr(messages[idx - 1].created_at) !== dateStr(msg.created_at);
                    return (
                      <React.Fragment key={msg.id}>
                        {showDate && (
                          <div className="text-center text-xs text-gray-400 my-2">{dateStr(msg.created_at)}</div>
                        )}
                        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'}`}>
                            <p>{msg.content}</p>
                            <p className={`text-xs mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'} text-right`}>{timeStr(msg.created_at)}</p>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-100">
                <div className="flex gap-2">
                  <input
                    className="input-field flex-1"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                    placeholder="Type a message..."
                  />
                  <button
                    onClick={handleSend}
                    disabled={sending || !newMsg.trim()}
                    className="btn-primary flex items-center gap-2 flex-shrink-0 disabled:opacity-50"
                  >
                    {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
