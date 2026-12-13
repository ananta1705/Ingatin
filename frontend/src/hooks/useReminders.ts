'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { isSameDay } from 'date-fns';
import { apiRequest } from '@/lib/api';
import { formatShortDateTime } from '@/lib/date-utils';
import type { Task, TaskListResult } from '@/lib/types';

export interface ReminderState {
  overdue: Task[];
  dueToday: Task[];
  upcoming24h: Task[];
  activeReminders: Task[];
  totalBadgeCount: number;
  notificationPermission: NotificationPermission | 'unsupported';
  requestBrowserNotification: () => Promise<
    NotificationPermission | 'unsupported'
  >;
  isLoading: boolean;
}

const PERMISSION_EVENT = 'ingatin:notification-permission';

function subscribePermission(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(PERMISSION_EVENT, handler);
  return () => window.removeEventListener(PERMISSION_EVENT, handler);
}

function getPermissionSnapshot(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

function getServerPermissionSnapshot(): NotificationPermission | 'unsupported' {
  return 'default';
}

export function useReminders(enabled: boolean = true): ReminderState {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const permission = useSyncExternalStore(
    subscribePermission,
    getPermissionSnapshot,
    getServerPermissionSnapshot,
  );
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', 'reminders-feed'],
    queryFn: () => apiRequest<TaskListResult>('/tasks?status=todo&limit=100'),
    enabled,
    refetchInterval: 60_000,
  });

  const computed = useMemo(() => {
    const tasks = data?.items ?? [];
    const now = new Date(nowMs);
    const in24HoursMs = nowMs + 24 * 60 * 60 * 1000;

    const overdue: Task[] = [];
    const dueToday: Task[] = [];
    const upcoming24h: Task[] = [];
    const activeReminders: Task[] = [];

    for (const task of tasks) {
      const dueMs = new Date(task.dueAt).getTime();
      if (dueMs < nowMs) {
        overdue.push(task);
        activeReminders.push(task);
        continue;
      }

      if (isSameDay(new Date(dueMs), now)) {
        dueToday.push(task);
      }

      if (dueMs <= in24HoursMs) {
        upcoming24h.push(task);
      }

      const offsets =
        task.reminderOffsets && task.reminderOffsets.length > 0
          ? task.reminderOffsets
          : [60];
      const maxOffsetMs = Math.max(...offsets) * 60 * 1000;
      if (dueMs - maxOffsetMs <= nowMs) {
        activeReminders.push(task);
      }
    }

    const badgeIds = new Set([
      ...overdue.map((t) => t.id),
      ...dueToday.map((t) => t.id),
      ...activeReminders.map((t) => t.id),
    ]);

    return {
      overdue,
      dueToday,
      upcoming24h,
      activeReminders,
      totalBadgeCount: badgeIds.size,
    };
  }, [data, nowMs]);

  useEffect(() => {
    if (
      permission !== 'granted' ||
      typeof window === 'undefined' ||
      !('Notification' in window)
    ) {
      return;
    }

    for (const task of computed.activeReminders) {
      if (notifiedIdsRef.current.has(task.id)) continue;
      const dueMs = new Date(task.dueAt).getTime();
      if (dueMs >= nowMs - 5 * 60 * 1000 && dueMs <= nowMs + 60 * 60 * 1000) {
        notifiedIdsRef.current.add(task.id);
        new window.Notification(`Pengingat Ingatin: ${task.title}`, {
          body: `Jatuh tempo ${formatShortDateTime(task.dueAt)}`,
          icon: '/icon.svg',
        });
      }
    }
  }, [computed.activeReminders, nowMs, permission]);

  const requestBrowserNotification = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported' as const;
    }
    const result = await window.Notification.requestPermission();
    window.dispatchEvent(new Event(PERMISSION_EVENT));
    return result;
  }, []);

  return {
    ...computed,
    notificationPermission: permission,
    requestBrowserNotification,
    isLoading,
  };
}
