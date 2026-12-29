export type UUID = string;
export type ISODateString = string;

export type UserStatus = "active" | "pending" | "suspended" | "banned";

export type UserRole =
  | "user"
  | "creator"
  | "moderator"
  | "admin"
  | "super_admin";

export type AccountVisibility = "public" | "private";

export interface UserProfile {
  id: UUID;
  username: string;
  displayName: string;
  biography: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  status: UserStatus;
  role: UserRole;
  visibility: AccountVisibility;
  isVerified: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type PremiumPlan = "free" | "premium" | "premium_plus";

export interface UserSubscription {
  id: UUID;
  userId: UUID;
  plan: PremiumPlan;
  billingPeriod: "monthly" | "yearly";
  startsAt: ISODateString;
  expiresAt: ISODateString | null;
  isActive: boolean;
}

export type CoinSource = "earned" | "purchased" | "bonus" | "refund";

export interface Wallet {
  id: UUID;
  userId: UUID;
  balance: number;
  currency: "VCOIN";
  updatedAt: ISODateString;
}

export interface WalletTransaction {
  id: UUID;
  walletId: UUID;
  amount: number;
  type: "credit" | "debit";
  source: CoinSource;
  description: string;
  referenceId: UUID | null;
  createdAt: ISODateString;
}

export type PostVisibility = "public" | "followers" | "private";

export interface Post {
  id: UUID;
  authorId: UUID;
  content: string;
  mediaUrls: string[];
  visibility: PostVisibility;
  likesCount: number;
  commentsCount: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface Comment {
  id: UUID;
  postId: UUID;
  authorId: UUID;
  content: string;
  createdAt: ISODateString;
}

export interface Story {
  id: UUID;
  authorId: UUID;
  mediaUrl: string;
  expiresAt: ISODateString;
  createdAt: ISODateString;
}

export type CommunityVisibility = "public" | "private" | "secret";

export type CommunityRole = "owner" | "admin" | "moderator" | "member";

export interface Community {
  id: UUID;
  name: string;
  description: string;
  coverUrl: string | null;
  visibility: CommunityVisibility;
  isPaid: boolean;
  entryPrice: number;
  ownerId: UUID;
  createdAt: ISODateString;
}

export type EventAccess = "free" | "paid";

export type EventStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "cancelled"
  | "completed";

export interface SocialEvent {
  id: UUID;
  creatorId: UUID;
  title: string;
  description: string;
  coverUrl: string | null;
  startsAt: ISODateString;
  endsAt: ISODateString;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  access: EventAccess;
  ticketPrice: number;
  capacity: number | null;
  status: EventStatus;
  createdAt: ISODateString;
}

export type PromotionStatus =
  | "draft"
  | "pending_review"
  | "active"
  | "paused"
  | "completed"
  | "rejected";

export interface EventPromotion {
  id: UUID;
  eventId: UUID;
  creatorId: UUID;
  totalBudget: number;
  dailyBudget: number | null;
  spentAmount: number;
  currency: "VCOIN";
  status: PromotionStatus;
  startsAt: ISODateString;
  endsAt: ISODateString;
  impressions: number;
  clicks: number;
  registrations: number;
  createdAt: ISODateString;
}

export interface EventTicket {
  id: UUID;
  eventId: UUID;
  userId: UUID;
  price: number;
  currency: "VCOIN" | "EUR";
  status: "reserved" | "paid" | "cancelled" | "refunded";
  createdAt: ISODateString;
}

export interface Follow {
  id: UUID;
  followerId: UUID;
  followingId: UUID;
  createdAt: ISODateString;
}

export interface Notification {
  id: UUID;
  userId: UUID;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: ISODateString;
}
