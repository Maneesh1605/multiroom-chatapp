import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Search, 
  Hash, 
  Users, 
  Settings, 
  LogOut,
  X,
  Crown,
  Sparkles
} from "lucide-react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Id } from "../../convex/_generated/dataModel";
import { CreateRoomModal } from "./CreateRoomModal";
import { JoinRoomModal } from "./JoinRoomModal";

interface SidebarProps {
  user: any;
  selectedRoomId: Id<"rooms"> | null;
  onRoomSelect: (roomId: Id<"rooms">) => void;
  onClose: () => void;
}

export function Sidebar({ user, selectedRoomId, onRoomSelect, onClose }: SidebarProps) {
  const { signOut } = useAuthActions();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const rooms = useQuery(api.rooms.getUserRooms) || [];

  const filteredRooms = rooms.filter(room =>
    room && room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="h-full bg-slate-900/50 backdrop-blur-xl border-r border-white/10 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-semibold">ChatFlow</h2>
                <p className="text-slate-400 text-sm">{user?.name || user?.email}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Room Actions */}
        <div className="p-4 border-b border-white/10">
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreateModal(true)}
              className="flex-1 flex items-center justify-center space-x-2 py-2 px-3 bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">Create</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowJoinModal(true)}
              className="flex-1 flex items-center justify-center space-x-2 py-2 px-3 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span className="text-sm font-medium">Join</span>
            </motion.button>
          </div>
        </div>

        {/* Rooms List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            <AnimatePresence>
              {filteredRooms.map((room) => room ? (
                <motion.button
                  key={room._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  whileHover={{ x: 4 }}
                  onClick={() => {
                    onRoomSelect(room._id);
                    if (window.innerWidth < 768) onClose();
                  }}
                  className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 ${
                    selectedRoomId === room._id
                      ? "bg-purple-500/20 text-white border border-purple-500/30"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <div className="relative">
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
                    {room.role === "admin" && (
                      <Crown className="absolute -top-1 -right-1 w-3 h-3 text-yellow-400" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium truncate">{room.name}</p>
                    <p className="text-xs text-slate-400">{room.memberCount} members</p>
                  </div>
                </motion.button>
              ) : null)}
            </AnimatePresence>
          </div>
        </div>

        {/* User Actions */}
        <div className="p-4 border-t border-white/10">
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex items-center justify-center space-x-2 py-2 px-3 bg-white/10 text-slate-300 rounded-lg hover:bg-white/20 hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm">Settings</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => signOut()}
              className="flex-1 flex items-center justify-center space-x-2 py-2 px-3 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Sign Out</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateRoomModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
      <JoinRoomModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
      />
    </>
  );
}
