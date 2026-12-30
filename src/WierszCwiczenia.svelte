<script lang="ts" module>
  import type { Zrodla } from './przejscie';

  /** Skąd wyjeżdżają objaśnienia otwarte stuknięciem tego wiersza. */
  export const zrodlaWiersza = (wiersz: HTMLElement): Zrodla => ({
    nazwa: wiersz.querySelector<HTMLElement>('.nazwa')!,
    ludzik: wiersz.querySelector<HTMLElement>('.miniatura')!,
  });
</script>

<script lang="ts">
  import Ludzik from './Ludzik.svelte';

  /** Ludzik jest z ćwiczenia; `tytul` podmienia napis, np. na nazwę treningu. */
  type Props = { id: string; nazwa: string; podpis: string; tytul?: string };
  let { id, nazwa, podpis, tytul = nazwa }: Props = $props();
</script>

<div class="miniatura"><Ludzik {id} {nazwa} /></div>
<div class="opis">
  <div class="nazwa">{tytul}</div>
  <div class="podpis przygaszony">{podpis}</div>
</div>

<style>
  .miniatura {
    width: 44px;
    height: 44px;
    padding: var(--odstep-xs);
    flex-shrink: 0;
    border-radius: var(--rog-pole);
    background: var(--kolor-pole);
  }

  .opis {
    flex: 1;
    min-width: 0;
  }

  .nazwa {
    font-size: 15px;
    font-weight: 600;
  }

  .podpis {
    margin-top: var(--odstep-xs);
    font-size: 12px;
  }
</style>
