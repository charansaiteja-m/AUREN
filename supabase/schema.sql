begin;
create schema if not exists hm_private;
revoke all on schema hm_private from public, anon, authenticated;
create table public.hm_products (
 id text primary key, name text not null check(length(trim(name)) between 1 and 100),
 category text not null check(category in ('Women','Men','Accessories')),
 price integer not null check(price between 1 and 1000000), description text not null check(length(description) between 1 and 800)
);
alter table public.hm_products add column product_type text not null default 'Other' check(length(trim(product_type)) between 1 and 50);
create table public.hm_variants (
 id text primary key, product text not null references public.hm_products(id),
 colour text not null check(length(trim(colour)) between 1 and 40), size text not null check(length(trim(size)) between 1 and 12),
 stock integer not null check(stock between 0 and 9999), image text not null,
 unique(product,colour,size)
);
create table public.hm_orders (
 id uuid primary key default gen_random_uuid(), buyer uuid not null references auth.users(id),
 created timestamptz not null default now(), items jsonb not null, total bigint not null,
 status text not null default 'Placed' check(status in ('Placed','Packed','Shipped','Delivered')),
 request_key uuid not null, unique(buyer,request_key)
);
create index hm_orders_buyer_created on public.hm_orders(buyer,created desc);
create table hm_private.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.hm_products enable row level security;
alter table public.hm_variants enable row level security;
alter table public.hm_orders enable row level security;
alter table hm_private.admins enable row level security;
create function hm_private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from hm_private.admins where user_id=(select auth.uid()))
$$;
create function public.hm_is_admin() returns boolean language sql stable security invoker set search_path='' as $$ select hm_private.is_admin() $$;
create policy browse on public.hm_products for select to authenticated using(true);
create policy browse on public.hm_variants for select to authenticated using(true);
create policy read_orders on public.hm_orders for select to authenticated using(buyer=(select auth.uid()) or (select hm_private.is_admin()));
create policy manage_inventory on public.hm_variants for update to authenticated using((select hm_private.is_admin())) with check((select hm_private.is_admin()));
create policy manage_order on public.hm_orders for update to authenticated using((select hm_private.is_admin())) with check((select hm_private.is_admin()));
create policy add_product on public.hm_products for insert to authenticated with check((select hm_private.is_admin()));
create policy add_variant on public.hm_variants for insert to authenticated with check((select hm_private.is_admin()));
revoke all on public.hm_products,public.hm_variants,public.hm_orders from public,anon,authenticated;
grant select,insert on public.hm_products,public.hm_variants to authenticated;
grant update(stock) on public.hm_variants to authenticated;
grant select,update(status) on public.hm_orders to authenticated;
create function hm_private.checkout(bag jsonb, retry_key uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare customer uuid:=auth.uid(); order_id uuid; line record; variant record; snapshot jsonb:='[]'; amount bigint:=0;
begin
 if customer is null then raise exception 'Sign in to checkout.'; end if;
 if retry_key is null then raise exception 'Missing checkout key.'; end if;
 perform pg_advisory_xact_lock(hashtextextended(customer::text||retry_key::text,0));
 select id into order_id from public.hm_orders where buyer=customer and request_key=retry_key;
 if found then return order_id; end if;
 if bag is null or jsonb_typeof(bag)<>'array' then raise exception 'Invalid shopping bag.'; end if;
 if jsonb_array_length(bag) not between 1 and 60 or (select count(distinct value->>'id') from jsonb_array_elements(bag))<>jsonb_array_length(bag) then raise exception 'Invalid shopping bag.'; end if;
 for line in select * from jsonb_to_recordset(bag) as x(id text,qty integer) order by id loop
  if line.qty is null or line.qty not between 1 and 99 then raise exception 'Invalid quantity.'; end if;
  select v.*,p.name,p.price into variant from public.hm_variants v join public.hm_products p on p.id=v.product where v.id=line.id for update of v;
  if not found or variant.stock<line.qty then raise exception 'Stock changed. Please review your bag.'; end if;
  update public.hm_variants set stock=stock-line.qty where id=line.id;
  amount:=amount+variant.price::bigint*line.qty;
  snapshot:=snapshot||jsonb_build_array(jsonb_build_object('name',variant.name,'price',variant.price,'colour',variant.colour,'size',variant.size,'qty',line.qty));
 end loop;
 insert into public.hm_orders(buyer,items,total,request_key) values(customer,snapshot,amount,retry_key) returning id into order_id;
 return order_id;
end $$;
create function public.hm_checkout(bag jsonb,retry_key uuid) returns uuid language sql security invoker set search_path='' as $$ select hm_private.checkout(bag,retry_key) $$;
create function public.hm_add_product(item jsonb) returns text language plpgsql security invoker set search_path='' as $$
declare new_id text:=gen_random_uuid()::text; label text;
begin
 if not hm_private.is_admin() then raise exception 'Store admin access required.'; end if;
 if jsonb_typeof(item->'sizes') is distinct from 'array' then raise exception 'Choose sizes.'; end if;
 if jsonb_array_length(item->'sizes') not between 1 and 8 or length(item->>'image')>90000 or item->>'image' !~ '^data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$' then raise exception 'Check sizes and photo.'; end if;
 insert into public.hm_products values(new_id,item->>'name',item->>'category',(item->>'price')::integer,item->>'description',coalesce(nullif(trim(item->>'product_type'),''),'Other'));
 for label in select distinct value from jsonb_array_elements_text(item->'sizes') loop
 insert into public.hm_variants values(gen_random_uuid()::text,new_id,item->>'colour',label,(item->>'stock')::integer,item->>'image');
 end loop;
 return new_id;
end $$;
revoke all on function hm_private.is_admin(),hm_private.checkout(jsonb,uuid),public.hm_is_admin(),public.hm_checkout(jsonb,uuid),public.hm_add_product(jsonb) from public,anon,authenticated;
grant usage on schema hm_private to authenticated;
grant execute on function hm_private.is_admin(),hm_private.checkout(jsonb,uuid),public.hm_is_admin(),public.hm_checkout(jsonb,uuid),public.hm_add_product(jsonb) to authenticated;
commit;

grant select on public.hm_products,public.hm_variants to anon;
create policy guest_product_browse on public.hm_products for select to anon using(true);
create policy guest_variant_browse on public.hm_variants for select to anon using(true);
