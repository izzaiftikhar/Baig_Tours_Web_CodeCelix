"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./auth-context";
import { BellIcon, LogoutIcon, MenuIcon } from "./icons";
import { dashboardService } from "@/lib/services/dashboard";
import { SITE_URL } from "@/lib/config";
import { timeAgo, cn } from "@/lib/utils";
import type { AdminNotification } from "@/lib/types";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<AdminNotification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      dashboardService
        .notifications()
        .then((n) => alive && setNotes(n))
        .catch(() => {});
    load();
    const t = setInterval(load, 60000); // poll every minute (backend may later push via websocket)
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unread = notes.filter((n) => !n.isRead).length;

  async function markAll() {
    await dashboardService.markAllRead().catch(() => {});
    setNotes((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 no-print">
      <button onClick={onMenu} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
        <MenuIcon />
      </button>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-2 sm:gap-4">
        <a href={SITE_URL} target="_blank" rel="noreferrer" className="hidden text-sm text-slate-500 hover:text-brand-700 sm:block">
          View website &rarr;
        </a>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((o) => !o)} className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100" aria-label={`Notifications (${unread} unread)`} aria-expanded={open}>
            <BellIcon />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                {unread > 0 && (
                  <button onClick={markAll} className="text-xs font-medium text-brand-700 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {notes.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-400">No notifications</li>}
                {notes.map((n) => {
                  const body = (
                    <div className={cn("px-4 py-3 text-sm hover:bg-slate-50", !n.isRead && "bg-brand-50/60")}>
                      <p className="font-medium text-slate-800">{n.title}</p>
                      <p className="text-slate-500">{n.message}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
                    </div>
                  );
                  return (
                    <li key={n.id}>
                      {n.link ? (
                        <Link href={n.link} onClick={() => setOpen(false)}>
                          {body}
                        </Link>
                      ) : (
                        body
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">{user?.name?.[0]?.toUpperCase() ?? "A"}</div>
          <div className="hidden text-sm leading-tight sm:block">
            <p className="font-medium text-slate-800">{user?.name}</p>
            <p className="text-xs capitalize text-slate-400">{user?.role?.replace("_", " ")}</p>
          </div>
          <button onClick={logout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600" aria-label="Log out" title="Log out">
            <LogoutIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
