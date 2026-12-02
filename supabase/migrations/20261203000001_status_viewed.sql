-- Új státusz: „megtekintve" (a karbantartó megnyitotta a bejelentést, de még nem dolgozott rajta).
alter table public.reports drop constraint reports_status_check;
alter table public.reports add constraint reports_status_check
  check (status in ('uj', 'megtekintve', 'folyamatban', 'megjavitva', 'elutasitva'));
