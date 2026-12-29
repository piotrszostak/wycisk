<script lang="ts">
  import KartaPostepu from './KartaPostepu.svelte';
  import { postepCiezaru } from './postepy';
  import type { Sesja } from './zapis';

  let { sesje }: { sesje: Sesja[] } = $props();
  const wiersze = $derived(postepCiezaru(sesje).map((p) => ({ ...p, jednostka: ' kg' })));
</script>

<KartaPostepu tytul="Ciężar hantla" opis="pierwszy → ostatni trening" {wiersze} />
