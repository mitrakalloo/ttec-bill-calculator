# Navbar
Top app bar combining the sidebar collapse toggle, global search, notification bell and user avatar menu.
- `sidebarCollapsed` / `onToggleSidebar` — drive the same collapsed state passed to `PageSidebar`'s `forceCollapsed`.
- `tenantName` — logo/tenant placeholder shown between the collapse button and search.
- `logoSrc` — optional logo image URL; falls back to the sky mark when omitted.
- `notifications`, `onMarkAllRead`, `onSelectNotification` — passed through to `NotificationBell`.
- `userName`, `userEmail`, `userMenuItems` — passed through to `UserAvatar`.
