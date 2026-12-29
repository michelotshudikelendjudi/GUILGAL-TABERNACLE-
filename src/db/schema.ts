import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const favorites = pgTable(
  'favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemKey: text('item_key').notNull(),
    itemType: text('item_type').notNull(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    content: text('content').notNull().default(''),
    referenceData: jsonb('reference_data'),
    addedAt: bigint('added_at', { mode: 'number' }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('favorites_user_item_idx').on(table.userId, table.itemKey),
  ],
);

export const readMarks = pgTable(
  'read_marks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    markType: text('mark_type').notNull(),
    markKey: text('mark_key').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('read_marks_user_type_key_idx').on(
      table.userId,
      table.markType,
      table.markKey,
    ),
  ],
);

export const readingPositions = pgTable('reading_positions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  bookId: text('book_id').notNull(),
  bookName: text('book_name').notNull(),
  chapter: integer('chapter').notNull(),
  verse: integer('verse').notNull(),
  positionTimestamp: bigint('position_timestamp', { mode: 'number' }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const userSettings = pgTable('user_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  theme: text('theme').notNull().default('dark-gold'),
  fontSize: text('font_size').notNull().default('base'),
  fontFamily: text('font_family').notNull().default('serif'),
  lineSpacing: text('line_spacing').notNull().default('normal'),
  textAlign: text('text_align').notNull().default('justify'),
  showVerseNumbers: boolean('show_verse_numbers').notNull().default(true),
  autoSaveReadingState: boolean('auto_save_reading_state').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  favorites: many(favorites),
  readMarks: many(readMarks),
  readingPosition: one(readingPositions, {
    fields: [users.id],
    references: [readingPositions.userId],
  }),
  settings: one(userSettings, {
    fields: [users.id],
    references: [userSettings.userId],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

export const readMarksRelations = relations(readMarks, ({ one }) => ({
  user: one(users, {
    fields: [readMarks.userId],
    references: [users.id],
  }),
}));
