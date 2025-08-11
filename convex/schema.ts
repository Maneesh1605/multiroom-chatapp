import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  rooms: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    createdBy: v.id("users"),
    isPrivate: v.boolean(),
    avatar: v.optional(v.id("_storage")),
    theme: v.optional(v.string()),
  })
    .index("by_creator", ["createdBy"])
    .searchIndex("search_rooms", {
      searchField: "name",
      filterFields: ["isPrivate"],
    }),

  roomMembers: defineTable({
    roomId: v.id("rooms"),
    userId: v.id("users"),
    joinedAt: v.number(),
    role: v.string(), // "admin", "member"
  })
    .index("by_room", ["roomId"])
    .index("by_user", ["userId"])
    .index("by_room_user", ["roomId", "userId"]),

  messages: defineTable({
    roomId: v.id("rooms"),
    authorId: v.id("users"),
    content: v.optional(v.string()),
    type: v.string(), // "text", "file", "image", "voice"
    fileId: v.optional(v.id("_storage")),
    fileName: v.optional(v.string()),
    fileSize: v.optional(v.number()),
    fileType: v.optional(v.string()),
    replyTo: v.optional(v.id("messages")),
    reactions: v.optional(v.array(v.object({
      emoji: v.string(),
      userId: v.id("users"),
    }))),
    edited: v.optional(v.boolean()),
    editedAt: v.optional(v.number()),
  })
    .index("by_room", ["roomId"])
    .index("by_author", ["authorId"])
    .searchIndex("search_messages", {
      searchField: "content",
      filterFields: ["roomId", "type"],
    }),

  typingIndicators: defineTable({
    roomId: v.id("rooms"),
    userId: v.id("users"),
    isTyping: v.boolean(),
    lastTyping: v.number(),
  })
    .index("by_room", ["roomId"])
    .index("by_user", ["userId"])
    .index("by_room_user", ["roomId", "userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
