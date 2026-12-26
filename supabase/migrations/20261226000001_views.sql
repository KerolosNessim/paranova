-- FR-V-02: visitors cannot write to contents, so counting goes through this function only.
create function public.increment_view(content_id uuid) returns void
language sql security definer set search_path = ''
as $$ update public.contents set view_count = view_count + 1 where id = content_id and status = 'published' $$;

revoke all on function public.increment_view(uuid) from public;
grant execute on function public.increment_view(uuid) to anon, authenticated;
