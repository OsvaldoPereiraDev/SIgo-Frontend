-- SIgo: preencher campos protegidos no servidor durante o INSERT de despesa.
create or replace function public.preparar_despesa_insert()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_empresa uuid := public.get_my_empresa();
  v_uid uuid := auth.uid();
begin
  if v_uid is null or v_empresa is null then
    raise exception 'Autenticação e associação ativa à empresa são obrigatórias.';
  end if;
  if new.tipo_despesa_id is null then raise exception 'Selecione o tipo de despesa.'; end if;
  if nullif(trim(coalesce(new.descricao, '')), '') is null then raise exception 'A descrição da despesa é obrigatória.'; end if;
  if coalesce(new.valor_bruto, 0) <= 0 or coalesce(new.valor_imposto, 0) < 0 then raise exception 'Os valores da despesa são inválidos.'; end if;
  new.empresa_id := v_empresa;
  new.criado_por_id := v_uid;
  new.valor_total := round(coalesce(new.valor_bruto, 0) + coalesce(new.valor_imposto, 0), 2);
  new.estado_aprovacao := 'pendente';
  new.estado_pagamento := 'pendente';
  new.valor_pago := 0;
  return new;
end;
$$;
drop trigger if exists trg_preparar_despesa_insert on public.despesa;
create trigger trg_preparar_despesa_insert before insert on public.despesa
for each row execute function public.preparar_despesa_insert();
revoke all on function public.preparar_despesa_insert() from public, anon, authenticated;
