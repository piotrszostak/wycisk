<script lang="ts">
  import KartaPostepu from './KartaPostepu.svelte';
  import { postepBezHantli } from './postepy';
  import { opisStopnia } from './teksty';
  import type { Sesja } from './zapis';

  let { sesje }: { sesje: Sesja[] } = $props();
  const wiersze = $derived(
    postepBezHantli(sesje).map((p) => ({
      ...p,
      jednostka: p.rodzaj === 'czas' ? ' s' : '',
      podpis: opisStopnia(p),
    })),
  );
</script>

<KartaPostepu
  tytul="Powtórzenia i czas"
  opis="najlepsza seria: pierwszy → ostatni trening"
  {wiersze}
  naPoczatek={5}
/>
