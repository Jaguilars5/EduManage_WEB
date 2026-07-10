import { Bell, GraduationCap, Menu, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { NotificationDropdown } from "@features/notifications/components/NotificationDropdown";
import { useNotificationController } from "@features/notifications/hooks/useNotificationController";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { unreadCount, togglePanel, loadUnreadCount } =
    useNotificationController();
  const [shake, setShake] = useState(false);
  const prevCountRef = useRef(unreadCount);

  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount]);

  useEffect(() => {
    if (unreadCount > prevCountRef.current) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 400);
      prevCountRef.current = unreadCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = unreadCount;
  }, [unreadCount]);

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-surface px-4 lg:px-6">
      <button
        type="button"
        className="rounded-lg p-2 text-text-secondary transition hover:bg-muted hover:text-text lg:hidden"
        onClick={onMenuClick}
        aria-label="Abrir menú"
      >
        <Menu className="size-5" />
      </button>

      <div className="relative hidden flex-1 max-w-md lg:block">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          placeholder="Búsqueda global..."
          className="w-full rounded-md bg-muted py-1.5 pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex w-full items-center justify-between lg:w-auto lg:justify-end">
        <div className="flex items-center gap-2 lg:hidden">
          <GraduationCap className="size-5 text-primary" />
          <span className="text-sm font-extrabold">EduManage</span>
        </div>

        <div className="relative">
          <button
            type="button"
            className="relative rounded-lg p-2 text-text-secondary transition hover:bg-muted hover:text-text"
            aria-label="Notificaciones"
            onClick={togglePanel}
          >
            <Bell className={`size-4 ${shake ? "animate-shake" : ""}`} />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-primary-fg shadow-sm ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          <NotificationDropdown />
        </div>
      </div>
    </header>
  );
}
