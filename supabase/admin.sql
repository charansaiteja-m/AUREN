-- Enter the UUID of the independently verified owner account from Authentication > Users.
insert into hm_private.admins(user_id)
select id from auth.users where id = 'REPLACE_WITH_VERIFIED_USER_UUID'::uuid
on conflict do nothing returning user_id;
