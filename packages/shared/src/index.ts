import { z } from "zod";

// ── Event ──────────────────────────────────────────────
export const EventStatus = z.enum(["draft", "open", "locked", "archived"]);
export type EventStatus = z.infer<typeof EventStatus>;

export const EventSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  location: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  status: EventStatus,
  budgetTotal: z.number().nullable(),
  passcode: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Event = z.infer<typeof EventSchema>;

// ── Attendee ───────────────────────────────────────────
export const RsvpStatus = z.enum(["pending", "attending", "not_attending", "maybe"]);
export type RsvpStatus = z.infer<typeof RsvpStatus>;

export const AttendeeSchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  rsvpStatus: RsvpStatus,
  magicToken: z.string(),
  createdAt: z.string(),
});
export type Attendee = z.infer<typeof AttendeeSchema>;

// ── Room Type ──────────────────────────────────────────
export const RoomTypeSchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  name: z.string().min(1),
  capacity: z.number().int().positive(),
  nightlyCost: z.number(),
});
export type RoomType = z.infer<typeof RoomTypeSchema>;

// ── Room Preference ────────────────────────────────────
export const RoomPreferenceSchema = z.object({
  id: z.string().uuid(),
  attendeeId: z.string().uuid(),
  roomTypeId: z.string().uuid(),
  roommatePref: z.string().nullable(),
});
export type RoomPreference = z.infer<typeof RoomPreferenceSchema>;

// ── Room Assignment ────────────────────────────────────
export const RoomAssignmentSchema = z.object({
  id: z.string().uuid(),
  attendeeId: z.string().uuid(),
  roomTypeId: z.string().uuid(),
  roomLabel: z.string(),
});
export type RoomAssignment = z.infer<typeof RoomAssignmentSchema>;

// ── Activity ───────────────────────────────────────────
export const ActivityStatus = z.enum(["proposed", "approved", "rejected"]);
export type ActivityStatus = z.infer<typeof ActivityStatus>;

export const ActivitySchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  durationMins: z.number().int().positive(),
  costPerPerson: z.number(),
  imageUrl: z.string().nullable(),
  status: ActivityStatus,
  createdBy: z.string().uuid().nullable(),
});
export type Activity = z.infer<typeof ActivitySchema>;

// ── Activity Vote ──────────────────────────────────────
export const VoteValue = z.enum(["upvote", "downvote"]);
export type VoteValue = z.infer<typeof VoteValue>;

export const ActivityVoteSchema = z.object({
  id: z.string().uuid(),
  activityId: z.string().uuid(),
  attendeeId: z.string().uuid(),
  vote: VoteValue,
});
export type ActivityVote = z.infer<typeof ActivityVoteSchema>;

// ── Budget Item ────────────────────────────────────────
export const BudgetItemStatus = z.enum(["estimated", "actual", "paid"]);
export type BudgetItemStatus = z.infer<typeof BudgetItemStatus>;

export const BudgetItemSchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  description: z.string().min(1),
  category: z.string().min(1),
  amount: z.number(),
  status: BudgetItemStatus,
});
export type BudgetItem = z.infer<typeof BudgetItemSchema>;

// ── Itinerary Block ────────────────────────────────────
export const ItineraryBlockSchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  dayDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  title: z.string().min(1),
  description: z.string().nullable(),
  location: z.string().nullable(),
  activityId: z.string().uuid().nullable(),
  sortOrder: z.number().int(),
});
export type ItineraryBlock = z.infer<typeof ItineraryBlockSchema>;

// ── Poll ───────────────────────────────────────────────
export const PollSchema = z.object({
  id: z.string().uuid(),
  eventId: z.string().uuid(),
  question: z.string().min(1),
  allowMultiple: z.boolean(),
  isAnonymous: z.boolean(),
  isClosed: z.boolean(),
  createdAt: z.string(),
});
export type Poll = z.infer<typeof PollSchema>;

// ── Poll Option ────────────────────────────────────────
export const PollOptionSchema = z.object({
  id: z.string().uuid(),
  pollId: z.string().uuid(),
  text: z.string().min(1),
  sortOrder: z.number().int(),
});
export type PollOption = z.infer<typeof PollOptionSchema>;

// ── Poll Vote ──────────────────────────────────────────
export const PollVoteSchema = z.object({
  id: z.string().uuid(),
  pollOptionId: z.string().uuid(),
  attendeeId: z.string().uuid(),
});
export type PollVote = z.infer<typeof PollVoteSchema>;
