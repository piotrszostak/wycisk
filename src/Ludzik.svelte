<script lang="ts">
  import { element } from './lista';
  import { kadr, linieMiejsc, LUDZIKI, szkielet, type Miejsce, type Punkt } from './ludziki';

  /** Ćwiczenie bez ludzika (własne) pokazuje pierwszą literę nazwy. */
  type Props = {
    id: string;
    nazwa: string;
    ruch?: boolean;
    /** Chwila z performance.now(), wspólna dla dwóch ludzików w tym samym ruchu; bez niej własna. */
    startRuchu?: number | undefined;
    opis?: string;
    /** Podświetlone części ciała. */
    miejsca?: readonly Miejsce[] | undefined;
    /** Czy podświetlenie pokazuje błąd, a nie krok ćwiczenia. */
    blad?: boolean;
  };
  let { id, nazwa, ruch = false, startRuchu, opis, miejsca, blad = false }: Props = $props();

  const MS_NA_POZE = 1200;
  // Druga poza najlepiej pokazuje ćwiczenie, więc od niej zaczyna się ruch i jej używa miniatura.
  const NAJLEPSZA_POZA = 1;

  let faza = $state(NAJLEPSZA_POZA);
  const ludzik = $derived(LUDZIKI[id]);
  const cialo = $derived(ludzik && szkielet(ludzik, faza));
  const widok = $derived(ruch || !cialo ? ([0, 0, 200] as const) : kadr(cialo));
  const grubosc = $derived(ruch ? 7 : widok[2] / 18);
  const linia = (punkty: readonly Punkt[]) => punkty.map((p) => p.join(',')).join(' ');

  $effect(() => {
    if (!ludzik) return;
    const { pozy } = ludzik;
    faza = NAJLEPSZA_POZA;
    if (!ruch || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = startRuchu ?? performance.now();
    let klatka = requestAnimationFrame(function rysuj(teraz) {
      faza = (NAJLEPSZA_POZA + Math.max(0, teraz - start) / MS_NA_POZE) % pozy.length;
      klatka = requestAnimationFrame(rysuj);
    });
    return () => cancelAnimationFrame(klatka);
  });
</script>

{#if ludzik && cialo}
  <svg
    viewBox="{widok[0]} {widok[1]} {widok[2]} {widok[2]}"
    fill="none"
    stroke="currentColor"
    stroke-width={grubosc}
    stroke-linecap="round"
    stroke-linejoin="round"
    role={opis ? 'img' : undefined}
    aria-label={opis}
    aria-hidden={opis ? undefined : 'true'}
  >
    {#if ruch}
      <line x1="6" y1="188" x2="194" y2="188" stroke="var(--kolor-pusty)" stroke-width="4" />
    {/if}
    {#if ludzik.sciana}
      {const x = $derived(ludzik.sciana)}
      <line x1={x} y1="20" x2={x} y2="188" stroke="var(--kolor-pusty)" stroke-width="4" />
    {/if}
    {#if ludzik.blat}
      {const [x, y] = $derived(ludzik.blat)}
      <polyline
        points="{x},{y} 194,{y} 194,188"
        stroke="var(--kolor-pusty)"
        stroke-width={ruch ? 4 : grubosc / 2}
      />
    {/if}
    {#if ludzik.krzeslo}
      {const [x, y] = $derived(ludzik.krzeslo)}
      <polyline
        points="{x},188 {x},{y} {x - 46},{y} {x - 46},188 {x - 46},{y - 48}"
        stroke="var(--kolor-pusty)"
        stroke-width={ruch ? 4 : grubosc / 2}
      />
    {/if}
    {#if miejsca}
      <g class={['znaki', { 'znaki-bledu': blad }]}>
        {#each linieMiejsc(cialo, miejsca) as znak, i (i)}
          <polyline points={linia(znak)} />
        {/each}
      </g>
    {/if}
    {#each [1, 0] as strona (strona)}
      {const noga = $derived(element(cialo.nogi, strona))}
      {const stopa = $derived(noga[2])}
      {const palce = $derived(element(cialo.palce, strona))}
      <g class={{ dalsza: strona === 1 && !ludzik.przodem }}>
        <polyline points={linia(noga)} />
        <polyline points={linia(element(cialo.rece, strona))} />
        {#if ludzik.stoi}<line x1={stopa[0]} y1={stopa[1]} x2={palce[0]} y2={palce[1]} />{/if}
      </g>
    {/each}
    <polyline
      points={linia(cialo.plecy ? [cialo.tulow[0], cialo.plecy, cialo.tulow[1]] : cialo.tulow)}
    />
    {#each cialo.guma as kawalek, i (i)}
      <polyline class="guma" points={linia(kawalek)} stroke-width={grubosc / 2} />
    {/each}
    {#if ludzik.hantle}
      {#each cialo.rece as [, , dlon], i (i)}
        <rect class="hantel" x={dlon[0] - 10} y={dlon[1] - 5} width="20" height="10" rx="3" />
      {/each}
    {/if}
    <circle cx={cialo.glowa[0]} cy={cialo.glowa[1]} r="12" />
  </svg>
{:else}
  <svg
    viewBox="0 0 200 200"
    role={opis ? 'img' : undefined}
    aria-label={opis ? nazwa : undefined}
    aria-hidden={opis ? undefined : 'true'}
  >
    <text x="100" y="104" text-anchor="middle" dominant-baseline="central">
      {[...nazwa][0]?.toUpperCase()}
    </text>
  </svg>
{/if}

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* Poświata przy dłoni wyciągniętej do brzegu rysunku wystaje poza niego. */
  svg:has(.znaki) {
    overflow: visible;
  }

  text {
    fill: var(--kolor-akcent);
    font-size: 150px;
    font-weight: 700;
  }

  .hantel {
    fill: var(--kolor-akcent);
    stroke: var(--kolor-akcent);
    stroke-width: 3;
  }

  .guma {
    stroke: var(--kolor-akcent);
  }

  .dalsza {
    stroke: var(--kolor-przygaszony);
  }

  .znaki {
    stroke: var(--kolor-akcent);
    stroke-width: 26;
  }

  .znaki-bledu {
    stroke: var(--kolor-blad);
  }

  @media (prefers-reduced-motion: no-preference) {
    .znaki-bledu {
      animation: mryganie 1s ease-in-out infinite alternate;
    }
  }

  @keyframes mryganie {
    from {
      opacity: 0.5;
    }

    to {
      opacity: 1;
    }
  }
</style>
