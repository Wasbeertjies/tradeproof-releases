import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { makeId } from './ids';
import type { Reminder } from './types';

export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Ferment reminders',
      importance: AndroidImportance.DEFAULT,
    });
  }
}

/**
 * Schedules a local notification. Returns the Reminder to store on the batch.
 * Throws if the user has refused notification permission.
 */
export async function scheduleReminder(opts: {
  batchId: string;
  batchName: string;
  title: string;
  date: Date;
  daily?: boolean;
}): Promise<Reminder> {
  const reminder: Reminder = {
    id: makeId(10),
    title: opts.title,
    date: opts.date.toISOString(),
    daily: opts.daily,
  };
  if (!notificationsSupported) return reminder;

  if (!(await ensurePermission())) {
    throw new Error('Notifications are turned off for this app. Turn them on in your phone settings to get reminders.');
  }
  await ensureChannel();

  const content: Notifications.NotificationContentInput = {
    title: opts.title,
    body: opts.batchName,
    data: { url: `/batch/${opts.batchId}` },
  };
  const trigger: Notifications.NotificationTriggerInput = opts.daily
    ? {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: opts.date.getHours(),
        minute: opts.date.getMinutes(),
        channelId: 'reminders',
      }
    : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: opts.date, channelId: 'reminders' };

  reminder.notificationId = await Notifications.scheduleNotificationAsync({ content, trigger });
  return reminder;
}

export async function cancelReminder(reminder: Reminder) {
  if (notificationsSupported && reminder.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(reminder.notificationId).catch(() => {});
  }
}

/** First firing for a preset: N days from now, rounded to a sensible time of day for whole-day presets. */
export function presetDate(days: number, hour = 9): Date {
  const d = new Date();
  if (days < 1) {
    d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
    return d;
  }
  d.setDate(d.getDate() + Math.round(days));
  d.setHours(hour, 0, 0, 0);
  return d;
}
