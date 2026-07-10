export interface TaskCompletedEvent {
  task_id: string;
  result: {
    total: number;
    processed: number;
    failed: number;
  };
}

export interface NotificationEvent {
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}

export interface EarlyAlertsGeneratedEvent {
  period_id: number;
  total_processed: number;
  alerts_created: number;
}

export interface SocketEventMap {
  task_completed: TaskCompletedEvent;
  notification: NotificationEvent;
  early_alerts_generated: EarlyAlertsGeneratedEvent;
}

export type SocketEventName = keyof SocketEventMap;

export type SocketEventData<T extends SocketEventName> =
  T extends keyof SocketEventMap ? SocketEventMap[T] : never;
