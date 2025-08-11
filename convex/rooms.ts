import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createRoom = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    isPrivate: v.boolean(),
    avatar: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const roomId = await ctx.db.insert("rooms", {
      name: args.name,
      description: args.description,
      createdBy: userId,
      isPrivate: args.isPrivate,
      avatar: args.avatar,
    });

    // Add creator as admin
    await ctx.db.insert("roomMembers", {
      roomId,
      userId,
      joinedAt: Date.now(),
      role: "admin",
    });

    return roomId;
  },
});

export const joinRoom = mutation({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if already a member
    const existingMember = await ctx.db
      .query("roomMembers")
      .withIndex("by_room_user", (q) => q.eq("roomId", args.roomId).eq("userId", userId))
      .unique();

    if (existingMember) {
      throw new Error("Already a member of this room");
    }

    await ctx.db.insert("roomMembers", {
      roomId: args.roomId,
      userId,
      joinedAt: Date.now(),
      role: "member",
    });

    return { success: true };
  },
});

export const getUserRooms = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const memberships = await ctx.db
      .query("roomMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const rooms = await Promise.all(
      memberships.map(async (membership) => {
        const room = await ctx.db.get(membership.roomId);
        if (!room) return null;

        const avatarUrl = room.avatar ? await ctx.storage.getUrl(room.avatar) : null;
        const memberCount = await ctx.db
          .query("roomMembers")
          .withIndex("by_room", (q) => q.eq("roomId", room._id))
          .collect()
          .then(members => members.length);

        return {
          ...room,
          avatarUrl,
          memberCount,
          role: membership.role,
        };
      })
    );

    return rooms.filter(Boolean);
  },
});

export const searchRooms = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const rooms = await ctx.db
      .query("rooms")
      .withSearchIndex("search_rooms", (q) => 
        q.search("name", args.query).eq("isPrivate", false)
      )
      .take(10);

    return Promise.all(rooms.map(async (room) => {
      const avatarUrl = room.avatar ? await ctx.storage.getUrl(room.avatar) : null;
      const memberCount = await ctx.db
        .query("roomMembers")
        .withIndex("by_room", (q) => q.eq("roomId", room._id))
        .collect()
        .then(members => members.length);

      // Check if user is already a member
      const isMember = await ctx.db
        .query("roomMembers")
        .withIndex("by_room_user", (q) => q.eq("roomId", room._id).eq("userId", userId))
        .unique();

      return {
        ...room,
        avatarUrl,
        memberCount,
        isMember: !!isMember,
      };
    }));
  },
});

export const getRoomDetails = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    // Check if user is a member
    const membership = await ctx.db
      .query("roomMembers")
      .withIndex("by_room_user", (q) => q.eq("roomId", args.roomId).eq("userId", userId))
      .unique();

    if (!membership) return null;

    const room = await ctx.db.get(args.roomId);
    if (!room) return null;

    const avatarUrl = room.avatar ? await ctx.storage.getUrl(room.avatar) : null;
    
    const members = await ctx.db
      .query("roomMembers")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        const user = await ctx.db.get(member.userId);
        if (!user) return null;
        
        const userAvatarUrl = user.image ? await ctx.storage.getUrl(user.image) : null;
        
        return {
          ...member,
          user: {
            ...user,
            avatarUrl: userAvatarUrl,
          },
        };
      })
    );

    return {
      ...room,
      avatarUrl,
      members: membersWithDetails.filter(Boolean),
      userRole: membership.role,
    };
  },
});
