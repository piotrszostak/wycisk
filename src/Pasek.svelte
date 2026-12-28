<script lang="ts">
  import Ikona from './Ikona.svelte';

  let { ekran }: { ekran: 'start' | 'biblioteka' | 'plan' | 'historia' } = $props();

  const POZYCJE = [
    { id: 'start', nazwa: 'Start', adres: '#start' },
    { id: 'biblioteka', nazwa: 'Biblioteka', adres: '#biblioteka' },
    { id: 'plan', nazwa: 'Plan', adres: '#plan' },
    { id: 'historia', nazwa: 'Historia', adres: '#historia' },
  ] as const;
</script>

<nav aria-label="Główna">
  {#each POZYCJE as p (p.id)}
    {const wybrana = $derived(p.id === ekran)}
    <a
      href={p.adres}
      class={{ wybrana }}
      aria-current={wybrana ? 'page' : undefined}
      aria-label={wybrana ? undefined : p.nazwa}
    >
      <Ikona nazwa={p.id} />{#if wybrana}{p.nazwa}{/if}
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed;
    left: 50%;
    bottom: var(--dol-ekranu);
    transform: translateX(-50%);
    display: flex;
    gap: var(--odstep-xs);
    padding: var(--odstep-s);
    background: var(--kolor-pasek);
    border: 1px solid var(--kolor-ramka);
    border-radius: var(--rog-kolo);
    box-shadow: var(--cien-pasek);
  }

  a {
    min-width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--odstep-s);
    border-radius: var(--rog-kolo);
    color: var(--kolor-przygaszony);
    font-size: 14px;
    font-weight: 700;
  }

  .wybrana {
    padding: 0 var(--odstep-l);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }
</style>
