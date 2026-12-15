-- 18 · ChocoEMU: nominación nueva «EL/LA MÁS TÓXICO(A)» (bloque Corazones del equipo)
-- Aparece sola en la votación y en los resultados. Se puede correr más de una vez.
insert into public.choco_nominaciones (id, bloque, titulo, frase) values
 (26, 'Corazones del equipo', 'EL/LA MÁS TÓXICO(A)', '«¿Dónde estás? ¿Con quién? ¿Por qué no contestas?»… y solo era para pedirte el informe.')
on conflict (id) do update set bloque = excluded.bloque, titulo = excluded.titulo, frase = excluded.frase;
