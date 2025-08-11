import { motion } from "framer-motion";
import { Menu, Sparkles, MessageCircle, Users, Shield, Zap } from "lucide-react";

interface WelcomeScreenProps {
  user: any;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export function WelcomeScreen({ user, onToggleSidebar, sidebarOpen }: WelcomeScreenProps) {
  const features = [
    {
      icon: MessageCircle,
      title: "Real-time Messaging",
      description: "Chat instantly with your team members"
    },
    {
      icon: Users,
      title: "Multiple Rooms",
      description: "Create and join different conversation rooms"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your conversations are protected and encrypted"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Built for speed and performance"
    }
  ];

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-900/50 to-purple-900/20 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!sidebarOpen && (
          <button
            onClick={onToggleSidebar}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex-1" />
      </div>

      {/* Welcome Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl mb-8">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Welcome to ChatFlow
            </h1>
            
            <p className="text-xl text-slate-300 mb-8">
              Hey {user?.name || user?.email?.split('@')[0]}! 👋
            </p>
            
            <p className="text-slate-400 mb-12 max-w-lg mx-auto">
              Get started by creating a new room or joining an existing one. 
              Connect with your team and start collaborating in real-time.
            </p>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300"
              >
                <feature.icon className="w-8 h-8 text-purple-400 mb-4 mx-auto" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-400 text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-12 text-slate-500 text-sm"
          >
            Select a room from the sidebar to start chatting
          </motion.div>
        </div>
      </div>
    </div>
  );
}
