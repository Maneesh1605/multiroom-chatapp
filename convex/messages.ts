import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const sendMessage = mutation({
  args: {
    roomId: v.id("rooms"),
    content: v.optional(v.string()),
    type: v.string(),
    fileId: v.optional(v.id("_storage")),
    fileName: v.optional(v.string()),
    fileSize: v.optional(v.number()),
    fileType: v.optional(v.string()),
    replyTo: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Verify user is a member of the room
    const membership = await ctx.db
      .query("roomMembers")
      .withIndex("by_room_user", (q) => q.eq("roomId", args.roomId).eq("userId", userId))
      .unique();

    if (!membership) throw new Error("Not a member of this room");

    const messageId = await ctx.db.insert("messages", {
      roomId: args.roomId,
      authorId: userId,
      content: args.content,
      type: args.type,
      fileId: args.fileId,
      fileName: args.fileName,
      fileSize: args.fileSize,
      fileType: args.fileType,
      replyTo: args.replyTo,
    });

    return messageId;
  },
});

export const getRoomMessages = query({
  args: { 
    roomId: v.id("rooms"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    // Verify user is a member of the room
    const membership = await ctx.db
      .query("roomMembers")
      .withIndex("by_room_user", (q) => q.eq("roomId", args.roomId).eq("userId", userId))
      .unique();

    if (!membership) return [];

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .order("desc")
      .take(args.limit || 50);

    const messagesWithDetails = await Promise.all(
      messages.map(async (message) => {
        const author = await ctx.db.get(message.authorId);
        if (!author) return null;

        const authorAvatarUrl = author.image ? await ctx.storage.getUrl(author.image) : null;
        const fileUrl = message.fileId ? await ctx.storage.getUrl(message.fileId) : null;

        let replyToMessage = null;
        if (message.replyTo) {
          const replyMsg = await ctx.db.get(message.replyTo);
          if (replyMsg) {
            const replyAuthor = await ctx.db.get(replyMsg.authorId);
            replyToMessage = {
              ...replyMsg,
              author: replyAuthor,
            };
          }
        }

        return {
          ...message,
          author: {
            ...author,
            avatarUrl: authorAvatarUrl,
          },
          fileUrl,
          replyToMessage,
        };
      })
    );

    return messagesWithDetails.filter(Boolean).reverse();
  },
});

export const addReaction = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    const reactions = message.reactions || [];
    const existingReaction = reactions.find(r => r.userId === userId && r.emoji === args.emoji);

    if (existingReaction) {
      // Remove reaction
      const updatedReactions = reactions.filter(r => !(r.userId === userId && r.emoji === args.emoji));
      await ctx.db.patch(args.messageId, { reactions: updatedReactions });
    } else {
      // Add reaction
      const updatedReactions = [...reactions, { emoji: args.emoji, userId }];
      await ctx.db.patch(args.messageId, { reactions: updatedReactions });
    }

    return { success: true };
  },
});

export const setTyping = mutation({
  args: {
    roomId: v.id("rooms"),
    isTyping: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return;

    const existing = await ctx.db
      .query("typingIndicators")
      .withIndex("by_room_user", (q) => q.eq("roomId", args.roomId).eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        isTyping: args.isTyping,
        lastTyping: Date.now(),
      });
    } else {
      await ctx.db.insert("typingIndicators", {
        roomId: args.roomId,
        userId,
        isTyping: args.isTyping,
        lastTyping: Date.now(),
      });
    }
  },
});

export const getTypingUsers = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const typingIndicators = await ctx.db
      .query("typingIndicators")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .filter((q) => q.and(
        q.eq(q.field("isTyping"), true),
        q.neq(q.field("userId"), userId),
        q.gt(q.field("lastTyping"), Date.now() - 5000) // 5 seconds
      ))
      .collect();

    const typingUsers = await Promise.all(
      typingIndicators.map(async (indicator) => {
        const user = await ctx.db.get(indicator.userId);
        return user ? { ...user, avatarUrl: user.image ? await ctx.storage.getUrl(user.image) : null } : null;
      })
    );

    return typingUsers.filter(Boolean);
  },
});
