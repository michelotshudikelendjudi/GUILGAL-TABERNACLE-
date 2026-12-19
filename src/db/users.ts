import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  favorites,
  readingPositions,
  readMarks,
  users,
  userSettings,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Une erreur est survenue lors de la requête.', { cause: error });
  }
}

export async function getUserSnapshot(uid: string) {
  try {
    const [user] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!user) {
      return {
        favorites: [],
        readMarks: [],
        readingPosition: null,
        settings: null,
      };
    }

    const [favRows, markRows, positionRows, settingsRows] = await Promise.all([
      db
        .select({
          id: favorites.itemKey,
          type: favorites.itemType,
          title: favorites.title,
          subtitle: favorites.subtitle,
          content: favorites.content,
          referenceData: favorites.referenceData,
          addedAt: favorites.addedAt,
        })
        .from(favorites)
        .where(eq(favorites.userId, user.id))
        .orderBy(desc(favorites.addedAt)),
      db
        .select({
          markType: readMarks.markType,
          markKey: readMarks.markKey,
        })
        .from(readMarks)
        .where(eq(readMarks.userId, user.id)),
      db
        .select({
          bookId: readingPositions.bookId,
          bookName: readingPositions.bookName,
          chapter: readingPositions.chapter,
          verse: readingPositions.verse,
          timestamp: readingPositions.positionTimestamp,
        })
        .from(readingPositions)
        .where(eq(readingPositions.userId, user.id))
        .limit(1),
      db
        .select({
          theme: userSettings.theme,
          fontSize: userSettings.fontSize,
          fontFamily: userSettings.fontFamily,
          lineSpacing: userSettings.lineSpacing,
          textAlign: userSettings.textAlign,
          showVerseNumbers: userSettings.showVerseNumbers,
          autoSaveReadingState: userSettings.autoSaveReadingState,
        })
        .from(userSettings)
        .where(eq(userSettings.userId, user.id))
        .limit(1),
    ]);

    return {
      favorites: favRows,
      readMarks: markRows,
      readingPosition: positionRows[0] ?? null,
      settings: settingsRows[0] ?? null,
    };
  } catch (error) {
    console.error('Database snapshot query failed:', error);
    throw new Error('Une erreur est survenue lors de la requête.', { cause: error });
  }
}

export interface FavoriteInput {
  id: string;
  type: 'verse' | 'song' | 'brochure';
  title: string;
  subtitle?: string;
  content?: string;
  referenceData?: unknown;
  addedAt: number;
}

export async function upsertFavoriteForUser(userId: number, input: FavoriteInput) {
  try {
    const [row] = await db
      .insert(favorites)
      .values({
        userId,
        itemKey: input.id,
        itemType: input.type,
        title: input.title,
        subtitle: input.subtitle ?? '',
        content: input.content ?? '',
        referenceData: input.referenceData ?? null,
        addedAt: input.addedAt,
      })
      .onConflictDoUpdate({
        target: [favorites.userId, favorites.itemKey],
        set: {
          title: input.title,
          subtitle: input.subtitle ?? '',
          content: input.content ?? '',
          referenceData: input.referenceData ?? null,
          addedAt: input.addedAt,
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database favorite upsert failed:', error);
    throw new Error('Une erreur est survenue lors de la sauvegarde.', { cause: error });
  }
}

export async function deleteFavoriteForUser(userId: number, itemKey: string) {
  try {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.itemKey, itemKey)));
  } catch (error) {
    console.error('Database favorite delete failed:', error);
    throw new Error('Une erreur est survenue lors de la suppression.', { cause: error });
  }
}

export interface UserSettingsInput {
  theme: string;
  fontSize: string;
  fontFamily: string;
  lineSpacing: string;
  textAlign: string;
  showVerseNumbers: boolean;
  autoSaveReadingState: boolean;
}

export async function upsertUserSettings(userId: number, input: UserSettingsInput) {
  try {
    const [row] = await db
      .insert(userSettings)
      .values({
        userId,
        ...input,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: {
          ...input,
          updatedAt: new Date(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database settings upsert failed:', error);
    throw new Error('Une erreur est survenue lors de la sauvegarde.', { cause: error });
  }
}

export async function upsertReadingPosition(
  userId: number,
  input: { bookId: string; bookName: string; chapter: number; verse: number; timestamp: number },
) {
  try {
    const [row] = await db
      .insert(readingPositions)
      .values({
        userId,
        bookId: input.bookId,
        bookName: input.bookName,
        chapter: input.chapter,
        verse: input.verse,
        positionTimestamp: input.timestamp,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: readingPositions.userId,
        set: {
          bookId: input.bookId,
          bookName: input.bookName,
          chapter: input.chapter,
          verse: input.verse,
          positionTimestamp: input.timestamp,
          updatedAt: new Date(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database reading position upsert failed:', error);
    throw new Error('Une erreur est survenue lors de la sauvegarde.', { cause: error });
  }
}

export async function toggleReadMark(
  userId: number,
  markType: string,
  markKey: string,
  active: boolean,
) {
  try {
    if (active) {
      await db
        .insert(readMarks)
        .values({ userId, markType, markKey })
        .onConflictDoNothing({
          target: [readMarks.userId, readMarks.markType, readMarks.markKey],
        });
    } else {
      await db
        .delete(readMarks)
        .where(
          and(
            eq(readMarks.userId, userId),
            eq(readMarks.markType, markType),
            eq(readMarks.markKey, markKey),
          ),
        );
    }
  } catch (error) {
    console.error('Database read mark update failed:', error);
    throw new Error('Une erreur est survenue lors de la mise à jour.', { cause: error });
  }
}
