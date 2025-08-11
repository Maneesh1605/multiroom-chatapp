import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Hash, Users, Globe, Lock } from "lucide-react";
import { toast } from "sonner";

interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JoinRoomModal({ isOpen, onClose }: JoinRoomModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const joinRoom = useMutation(api.rooms.joinRoom);
  
  const searchResults = useQuery(
    api.rooms.searchRooms,
    searchQuery.trim() ? { query: searchQuery.trim() } : "skip"
  ) || [];

  const handleJoinRoom = async (roomId: string) => {
    try {
      await joinRoom({ roomId: roomId as any });
      toast.success("Joined room successfully!");
      onClose();
    } catch (error) {
      toast.error("Failed to join room");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Join Room</h2>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                placeholder="Search for rooms..."
              />
            </div>

            {/* Results */}
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {searchQuery.trim() === "" ? (
                <div className="text-center py-8 text-slate-400">
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Start typing to search for rooms</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Hash className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No rooms found</p>
                </div>
              ) : (
                <AnimatePresence>
                  {searchResults.map((room) => (
                    <motion.div
                      key={room._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        {room.avatarUrl ? (
                          <img
                            src={room.avatarUrl}
                            alt={room.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-r from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
                            <Hash className="w-5 h-5 text-slate-300" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-white">{room.name}</h3>
                            {room.isPrivate ? (
                              <Lock className="w-4 h-4 text-yellow-400" />
                            ) : (
                              <Globe className="w-4 h-4 text-green-400" />
                            )}
                          </div>
                          <div className="flex items-center space-x-1 text-sm text-slate-400">
                            <Users className="w-3 h-3" />
                            <span>{room.memberCount} members</span>
                          </div>
                        </div>
                      </div>
                      
                      {room.isMember ? (
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm">
                          Joined
                        </span>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleJoinRoom(room._id)}
                          className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm font-medium"
                        >
                          Join
                        </motion.button>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
