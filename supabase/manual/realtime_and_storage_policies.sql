-- SIgo: configuração aplicada no projeto Supabase.
-- As tabelas operacionais já estão incluídas na publicação supabase_realtime.
do $$
declare t text;
begin
  foreach t in array array[
    'reserva','hospedagem','movimentacao_cama','despesa','fornecedor',
    'fatura','pagamento','documento','registo_fotografico'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename=t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Presença privada: cada membro só pode entrar no tópico da sua empresa.
drop policy if exists sigo_presence_read_company on realtime.messages;
create policy sigo_presence_read_company on realtime.messages
for select to authenticated
using (extension='presence' and realtime.topic()='sigo-presence:' || (select public.get_my_empresa())::text);

drop policy if exists sigo_presence_write_company on realtime.messages;
create policy sigo_presence_write_company on realtime.messages
for insert to authenticated
with check (extension='presence' and realtime.topic()='sigo-presence:' || (select public.get_my_empresa())::text);

-- Aplicadas antes da criação do bucket privado sigo-documentos.
drop policy if exists sigo_documents_read_company on storage.objects;
create policy sigo_documents_read_company on storage.objects
for select to authenticated using (
  bucket_id='sigo-documentos' and (storage.foldername(name))[1]=(select public.get_my_empresa())::text
);

drop policy if exists sigo_documents_insert_company on storage.objects;
create policy sigo_documents_insert_company on storage.objects
for insert to authenticated with check (
  bucket_id='sigo-documentos' and (storage.foldername(name))[1]=(select public.get_my_empresa())::text
);

drop policy if exists sigo_documents_delete_company on storage.objects;
create policy sigo_documents_delete_company on storage.objects
for delete to authenticated using (
  bucket_id='sigo-documentos' and (storage.foldername(name))[1]=(select public.get_my_empresa())::text
);
