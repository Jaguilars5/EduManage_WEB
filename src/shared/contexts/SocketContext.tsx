import { createContext, useEffect } from "react";

import { setEarlyAlertsGenerated } from "@features/analytics/early-alerts/early-alerts.slice";
import { addCompletedTaskId } from "@features/analytics/risk-scores/risk-scores.slice";
import { incrementUnread } from "@features/notifications/notification.slice";

import { useSocket } from "../hooks/useSocket";
import { useAppDispatch } from "../redux/hooks";

import type { ReactNode } from "react";
import type { Socket } from "socket.io-client";

export interface SocketContextValue {
  socket: Socket | null;
  connected: boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const SocketContext = createContext<SocketContextValue>({
  socket: null,
  connected: false,
});

function GlobalTaskListener({ socket }: { socket: Socket | null }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!socket) return;

    const taskHandler = (data: { task_id: string }) => {
      dispatch(addCompletedTaskId(data.task_id));
    };
    const notificationHandler = () => {
      dispatch(incrementUnread());
    };
    const earlyAlertsHandler = () => {
      dispatch(setEarlyAlertsGenerated());
    };

    socket.on("task_completed", taskHandler);
    socket.on("notification", notificationHandler);
    socket.on("early_alerts_generated", earlyAlertsHandler);

    return () => {
      socket.off("task_completed", taskHandler);
      socket.off("notification", notificationHandler);
      socket.off("early_alerts_generated", earlyAlertsHandler);
    };
  }, [socket, dispatch]);

  return null;
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const { socket, connected } = useSocket();

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      <GlobalTaskListener socket={socket} />
      {children}
    </SocketContext.Provider>
  );
}
