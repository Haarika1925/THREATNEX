
alter table public.scan_history
  drop constraint if exists scan_history_scan_type_check;

alter table public.scan_history
  add constraint scan_history_scan_type_check
  check (scan_type in ('email', 'sms', 'url', 'voice', 'call', 'opportunity'));
