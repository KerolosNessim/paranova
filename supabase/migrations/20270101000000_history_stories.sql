-- "History stories" section: a new content type and its series kind.
-- Only widens two check constraints. No row is changed or removed.
alter table public.contents
  drop constraint contents_type_check,
  add constraint contents_type_check check (type in ('documentary', 'podcast', 'sketch', 'history'));

alter table public.shows
  drop constraint shows_kind_check,
  add constraint shows_kind_check check (kind in ('podcast', 'sketch_series', 'history_series'));
