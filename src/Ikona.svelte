<script lang="ts" module>
  // Ikony z makiety „wycisk” (siatka 24 × 24, linia 2).
  const LINIE = {
    zamknij: 'M6 6l12 12M18 6L6 18',
    wroc: 'M15 5l-7 7 7 7',
    dalej: 'M9 5l7 7-7 7',
    wGore: 'M5 15l7-7 7 7',
    wDol: 'M5 9l7 7 7-7',
    zrobione: 'M5 12.5l4.5 4.5L19 7.5',
    start: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    biblioteka:
      'M6 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z' +
      'M15 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z' +
      'M6 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z' +
      'M15 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z',
    // Źródło: zasoby/ZRODLA.md.
    plan:
      'M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z' +
      'M3 10h18M7.5 2v4M16.5 2v4',
    historia: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    minus: 'M5 12h14',
    plus: 'M12 5v14M5 12h14',
    // Źródła tych dwóch: zasoby/ZRODLA.md.
    dzwiek:
      'M12.5 4.5L7 9.2H2v6h5l5.5 4.8z' +
      'M15.4 8.8a6.2 6.2 0 0 1 0 6.9M17.6 6.6a9.6 9.6 0 0 1 0 11.4',
    cisza: 'M12.5 4.5L7 9.2H2v6h5l5.5 4.8zM15.7 8.3l6.4 7.7M22.1 8.3l-6.4 7.7',
  };
  const PELNE = {
    graj: 'M7 4l13 8-13 8z',
    pauza:
      'M7 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1z' +
      'M15 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1z',
    // Źródła tych dwóch: zasoby/ZRODLA.md.
    stop: 'M6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-12a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1z',
    nastepny:
      'M5 5l11 7-11 7zM17 5h1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1z',
  };
</script>

<script lang="ts">
  type Props = { nazwa: keyof typeof LINIE | keyof typeof PELNE; rozmiar?: number };
  let { nazwa, rozmiar = 20 }: Props = $props();
</script>

<svg width={rozmiar} height={rozmiar} viewBox="0 0 24 24" aria-hidden="true">
  {#if nazwa in PELNE}
    <path d={PELNE[nazwa as keyof typeof PELNE]} fill="currentColor" />
  {:else}
    <path
      d={LINIE[nazwa as keyof typeof LINIE]}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {/if}
</svg>

<style>
  svg {
    flex-shrink: 0;
  }
</style>
