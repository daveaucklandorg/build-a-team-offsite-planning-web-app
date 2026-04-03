import { sqliteTable, text, integer, real, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const events = sqliteTable("events", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  location: text("location"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: text("status").notNull().default("draft"),
  budgetTotal: real("budget_total"),
  passcode: text("passcode"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const attendees = sqliteTable("attendees", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  rsvpStatus: text("rsvp_status").notNull().default("pending"),
  magicToken: text("magic_token").notNull().unique(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const roomTypes = sqliteTable("room_types", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  nightlyCost: real("nightly_cost").notNull(),
});

export const roomPreferences = sqliteTable("room_preferences", {
  id: text("id").primaryKey(),
  attendeeId: text("attendee_id").notNull().references(() => attendees.id),
  roomTypeId: text("room_type_id").notNull().references(() => roomTypes.id),
  roommatePref: text("roommate_pref"),
});

export const roomAssignments = sqliteTable("room_assignments", {
  id: text("id").primaryKey(),
  attendeeId: text("attendee_id").notNull().references(() => attendees.id),
  roomTypeId: text("room_type_id").notNull().references(() => roomTypes.id),
  roomLabel: text("room_label").notNull(),
});

export const activities = sqliteTable("activities", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
  description: text("description"),
  durationMins: integer("duration_mins").notNull(),
  costPerPerson: real("cost_per_person").notNull(),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("proposed"),
  createdBy: text("created_by").references(() => attendees.id),
});

export const activityVotes = sqliteTable("activity_votes", {
  id: text("id").primaryKey(),
  activityId: text("activity_id").notNull().references(() => activities.id),
  attendeeId: text("attendee_id").notNull().references(() => attendees.id),
  vote: text("vote").notNull(),
}, (table) => [
  uniqueIndex("activity_votes_activity_attendee_idx").on(table.activityId, table.attendeeId),
]);

export const budgetItems = sqliteTable("budget_items", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  description: text("description").notNull(),
  category: text("category").notNull(),
  amount: real("amount").notNull(),
  status: text("status").notNull().default("estimated"),
});

export const itineraryBlocks = sqliteTable("itinerary_blocks", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  dayDate: text("day_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location"),
  activityId: text("activity_id").references(() => activities.id),
  sortOrder: integer("sort_order").notNull(),
});

export const polls = sqliteTable("polls", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull().references(() => events.id),
  question: text("question").notNull(),
  allowMultiple: integer("allow_multiple").notNull().default(0),
  isAnonymous: integer("is_anonymous").notNull().default(0),
  isClosed: integer("is_closed").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const pollOptions = sqliteTable("poll_options", {
  id: text("id").primaryKey(),
  pollId: text("poll_id").notNull().references(() => polls.id),
  text: text("text").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const pollVotes = sqliteTable("poll_votes", {
  id: text("id").primaryKey(),
  pollOptionId: text("poll_option_id").notNull().references(() => pollOptions.id),
  attendeeId: text("attendee_id").notNull().references(() => attendees.id),
}, (table) => [
  uniqueIndex("poll_votes_option_attendee_idx").on(table.pollOptionId, table.attendeeId),
]);
