-- SIgo: retirar execução pública/anónima de funções internas e RPCs de negócio.
-- Funções exclusivamente de trigger/event trigger não são endpoints RPC.
revoke all on function public.guard_reserva_status() from public, anon, authenticated;
revoke all on function public.handle_new_user_sync() from public, anon, authenticated;
revoke all on function public.recalcular_estado_fatura() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
revoke all on function public.sync_user_to_auth() from public, anon, authenticated;

-- RPCs continuam disponíveis apenas para utilizadores autenticados.
revoke execute on function public.decidir_despesa(uuid, boolean, text) from public, anon;
revoke execute on function public.decidir_reserva(uuid, boolean, text) from public, anon;
revoke execute on function public.emitir_fatura_hospedagem(uuid, timestamp with time zone) from public, anon;
revoke execute on function public.get_my_empresa() from public, anon;
revoke execute on function public.get_my_role() from public, anon;
revoke execute on function public.registar_checkin(uuid) from public, anon;
revoke execute on function public.registar_checkout(uuid, text) from public, anon;
revoke execute on function public.registar_pagamento_despesa(uuid, numeric, text, text, text) from public, anon;
revoke execute on function public.registar_pagamento_fatura(uuid, numeric, text, text, text) from public, anon;
revoke execute on function public.transferir_cama(uuid, uuid, text) from public, anon;

grant execute on function public.decidir_despesa(uuid, boolean, text) to authenticated;
grant execute on function public.decidir_reserva(uuid, boolean, text) to authenticated;
grant execute on function public.emitir_fatura_hospedagem(uuid, timestamp with time zone) to authenticated;
grant execute on function public.get_my_empresa() to authenticated;
grant execute on function public.get_my_role() to authenticated;
grant execute on function public.registar_checkin(uuid) to authenticated;
grant execute on function public.registar_checkout(uuid, text) to authenticated;
grant execute on function public.registar_pagamento_despesa(uuid, numeric, text, text, text) to authenticated;
grant execute on function public.registar_pagamento_fatura(uuid, numeric, text, text, text) to authenticated;
grant execute on function public.transferir_cama(uuid, uuid, text) to authenticated;
