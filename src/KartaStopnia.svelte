<script lang="ts">
  import { podwojneStukniecie } from './przebieg';
  import type { PytanieOStopien } from './sciezki';
  import { dawka, sprzetStopnia } from './teksty';

  type Props = { pytanie: PytanieOStopien; onodpowiedz: (tak: boolean) => void };
  let { pytanie, onodpowiedz }: Props = $props();
  const { kierunek, obecne, nowe, granica } = $derived(pytanie);
  const wyzej = $derived(kierunek === 'wyzej');
  const wynik = $derived(dawka({ ...obecne, ile: granica }));
  // Stopnie z hantlami i gumą często mają tę samą nazwę, a różnią się tylko obciążeniem.
  const sprzet = $derived({ obecny: sprzetStopnia(obecne), nowy: sprzetStopnia(nowe) });

  // Następna karta staje w miejscu poprzedniej, więc drugie szybkie stuknięcie to pomyłka.
  const fazaOd = Date.now();
  function stuknieto(tak: boolean) {
    if (!podwojneStukniecie({ fazaOd }, Date.now())) onodpowiedz(tak);
  }
</script>

<section class="karta">
  <div>
    <div class="nadtytul">{wyzej ? 'Gotowe na więcej?' : 'Za ciężko?'}</div>
    <h2>
      {nowe.nazwa}{#if sprzet.nowy}, <span class="dawka">{sprzet.nowy}</span>{/if}
    </h2>
    <p class="przygaszony">
      {obecne.nazwa}{#if sprzet.obecny}, <span class="dawka">{sprzet.obecny}</span>{/if}: dwa razy z
      rzędu
      {#if wyzej}<span class="dawka">{obecne.serie}×{wynik}.</span> W nowej
      {:else}seria <span class="dawka">poniżej {wynik}.</span> W łatwiejszej
      {/if}
      wersji cel to
      <span class="dawka">{nowe.serie}×{dawka(nowe)}.</span>
    </p>
  </div>
  <div class="przyciski">
    <button class="przycisk" onclick={() => stuknieto(false)}>
      {wyzej ? 'Jeszcze nie' : 'Zostaję'}
    </button>
    <button class="przycisk przycisk-glowny" onclick={() => stuknieto(true)}>
      {wyzej ? 'Tak' : 'Wróć'}
    </button>
  </div>
</section>

<style>
  section {
    padding: var(--odstep-xl);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
  }

  h2 {
    font-size: 22px;
    font-weight: 700;
  }

  p {
    margin-top: var(--odstep-xs);
    font-size: 14px;
    line-height: 1.4;
  }

  .dawka {
    white-space: nowrap;
  }

  .przyciski {
    display: flex;
    gap: var(--odstep-s);
  }

  .przycisk {
    flex: 1;
  }
</style>
