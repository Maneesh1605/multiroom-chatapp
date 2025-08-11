import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Menu, 
  Send, 
  Paperclip, 
  Smile, 
  MoreVertical,
  Hash,
  Users,
  File,
  Download
} from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface ChatRoomProps {
  roomId: Id<"rooms">;
  user: any;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export function ChatRoom({ roomId, user, onToggleSidebar, sidebarOpen }: ChatRoomProps) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const room = useQuery(api.rooms.getRoomDetails, { roomId });
  const messages = useQuery(api.messages.getRoomMessages, { roomId }) || [];
  const typingUsers = useQuery(api.messages.getTypingUsers, { roomId }) || [];
  
  const sendMessage = useMutation(api.messages.sendMessage);
  const setTyping = useMutation(api.messages.setTyping);
  const generateUploadUrl = useMutation(api.users.generateUploadUrl);
  const addReaction = useMutation(api.messages.addReaction);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await sendMessage({
        roomId,
        content: message.trim(),
        type: "text",
      });
      setMessage("");
      handleStopTyping();
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      setTyping({ roomId, isTyping: true });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 3000);
  };

  const handleStopTyping = () => {
    if (isTyping) {
      setIsTyping(false);
      setTyping({ roomId, isTyping: false });
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();

      const fileType = file.type.startsWith("image/") ? "image" : "file";
      
      await sendMessage({
        roomId,
        type: fileType,
        fileId: storageId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      });

      toast.success("File uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload file");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!room) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-900/50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-900/30 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center space-x-3">
          {!sidebarOpen && (
            <button
              onClick={onToggleSidebar}
              className="p-2 text-slate-400 hover:text-white transition-colors md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          
          {room.avatarUrl ? (
            <img
              src={room.avatarUrl}
              alt={room.name}
              className="w-8 h-8 rounded-lg object-cover"
            />
          ) : (
            <div className="w-8 h-8 bg-gradient-to-r from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
              <Hash className="w-4 h-4 text-slate-300" />
            </div>
          )}
          
          <div>
            <h2 className="text-lg font-semibold text-white">{room.name}</h2>
            <div className="flex items-center space-x-1 text-sm text-slate-400">
              <Users className="w-3 h-3" />
              <span>{room.members?.length} members</span>
            </div>
          </div>
        </div>
        
        <button className="p-2 text-slate-400 hover:text-white transition-colors">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => msg ? (
            <motion.div
              key={msg._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex space-x-3"
            >
              <img
                src={msg.author?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.author?.name || msg.author?.email || 'user'}`}
                alt={msg.author?.name || msg.author?.email || 'User'}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-white text-sm">
                    {msg.author?.name || msg.author?.email || 'Unknown User'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatTime(msg._creationTime)}
                  </span>
                </div>
                
                {msg.type === "text" && msg.content && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-2 max-w-lg">
                    <p className="text-slate-200 break-words">{msg.content}</p>
                  </div>
                )}
                
                {msg.type === "image" && msg.fileUrl && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl rounded-tl-sm p-2 max-w-sm">
                    <img
                      src={msg.fileUrl}
                      alt={msg.fileName || 'Image'}
                      className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(msg.fileUrl!, '_blank')}
                    />
                    {msg.fileName && (
                      <p className="text-xs text-slate-400 mt-2 truncate">{msg.fileName}</p>
                    )}
                  </div>
                )}
                
                {msg.type === "file" && msg.fileUrl && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl rounded-tl-sm p-4 max-w-sm">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                        <File className="w-5 h-5 text-purple-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{msg.fileName || 'File'}</p>
                        <p className="text-xs text-slate-400">
                          {msg.fileSize ? formatFileSize(msg.fileSize) : ''}
                        </p>
                      </div>
                      <a
                        href={msg.fileUrl}
                        download={msg.fileName || 'file'}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Reactions */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Object.entries(
                      msg.reactions.reduce((acc, reaction) => {
                        acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                    ).map(([emoji, count]) => (
                      <button
                        key={emoji}
                        onClick={() => addReaction({ messageId: msg._id, emoji })}
                        className="flex items-center space-x-1 px-2 py-1 bg-white/10 rounded-full text-xs hover:bg-white/20 transition-colors"
                      >
                        <span>{emoji}</span>
                        <span className="text-slate-400">{count}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ) : null)}
        </AnimatePresence>

        {/* Typing Indicators */}
        {typingUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center space-x-2 text-slate-400 text-sm"
          >
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span>
              {typingUsers.filter(Boolean).map(u => u?.name || u?.email || 'User').join(', ')} 
              {typingUsers.length === 1 ? ' is' : ' are'} typing...
            </span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-white/10 bg-slate-900/50">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                handleTyping();
              }}
              onBlur={handleStopTyping}
              placeholder={`Message #${room.name}`}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          
          <button
            type="button"
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <Smile className="w-5 h-5" />
          </button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={!message.trim()}
            className="p-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </form>
        
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt"
        />
      </div>
    </div>
  );
}
