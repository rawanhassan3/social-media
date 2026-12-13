export const typeDefs = `#graphql
  type UserSummary {
    id: ID!
    firstName: String!
    lastName: String!
    fullName: String!
    image: String
    bio: String
    isPrivate: Boolean
  }

  type UserProfile {
    id: ID!
    firstName: String!
    lastName: String!
    fullName: String!
    email: String
    image: String
    bio: String
    isPrivate: Boolean!
    followersCount: Int!
    followingCount: Int!
    isFollowing: Boolean
    requestSent: Boolean
    createdAt: String
  }

  type Comment {
    id: ID!
    content: String!
    postId: ID!
    parentId: ID
    author: UserSummary
    replies: [Comment!]!
    createdAt: String
    updatedAt: String
  }

  type Post {
    id: ID!
    content: String!
    author: UserSummary
    commentsCount: Int!
    comments: [Comment!]!
    createdAt: String
    updatedAt: String
  }

  type Notification {
    id: ID!
    recipientId: ID!
    sender: UserSummary
    postId: ID!
    commentId: ID!
    type: String!
    message: String!
    isSeen: Boolean!
    createdAt: String
  }

  type PageMeta {
    count: Int!
    totalPages: Int!
    currentPage: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    page: Int!
  }

  type PaginatedPosts {
    data: [Post!]!
    meta: PageMeta!
  }

  type NotificationList {
    notifications: [Notification!]!
    meta: PageMeta!
    unreadCount: Int!
  }

  type Message {
    id: ID!
    senderId: ID!
    receiverId: ID!
    sender: UserSummary
    receiver: UserSummary
    content: String!
    isRead: Boolean!
    createdAt: String
  }

  type PaginatedMessages {
    data: [Message!]!
    meta: PageMeta!
  }

  type DeleteResponse {
    deleted: Boolean!
    deletedCount: Int
  }

  input UpdateProfileInput {
    fullName: String
    bio: String
    phone: String
  }

  input CreatePostInput {
    content: String!
  }

  input UpdatePostInput {
    content: String!
  }

  input CreateCommentInput {
    postId: ID!
    content: String!
    parentId: ID
  }

  input SendMessageInput {
    receiverId: ID!
    content: String!
  }

  type Query {
    me: UserProfile!
    userProfile(userId: ID!): UserProfile!
    feed(page: Int, limit: Int): PaginatedPosts!
    myPosts(page: Int, limit: Int): PaginatedPosts!
    post(postId: ID!): Post!
    postComments(postId: ID!, page: Int, limit: Int): [Comment!]!
    notifications(page: Int, limit: Int, unreadOnly: Boolean): NotificationList!
    chatHistory(withUserId: ID!, page: Int, limit: Int): PaginatedMessages!
  }

  type Mutation {
    updateProfile(input: UpdateProfileInput!): UserProfile!
    createPost(input: CreatePostInput!): Post!
    updatePost(postId: ID!, input: UpdatePostInput!): Post!
    deletePost(postId: ID!): DeleteResponse!
    createComment(input: CreateCommentInput!): Comment!
    deleteComment(commentId: ID!): DeleteResponse!
    markNotificationSeen(notificationId: ID!): Notification!
    markAllNotificationsSeen: Int!
    sendMessage(input: SendMessageInput!): Message!
  }
`;
