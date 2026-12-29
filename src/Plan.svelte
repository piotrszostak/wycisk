<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { NAJDLUZSZA_NAZWA } from './kreator';
  import { element } from './lista';
  import {
    dataDnia,
    dniTygodnia,
    doWypelnienia,
    gotoweSzablony,
    nazwaWydarzenia,
    numerDnia,
    poczatekTreningu,
    poniedzialek,
    przesunTydzien,
    pusty,
    wydarzenie,
    zDniem,
    zrobione,
    zTygodniem,
    type DniPlanu,
    type PozycjaPlanu,
    type Szablon,
  } from './plan';
  import Pole from './Pole.svelte';
  import Pytanie from './Pytanie.svelte';
  import { wyglad } from './sciezki';
  import { pobierzPlik } from './telefon';
  import { dzienTygodnia, liczbaSlowo, nazwaDnia, skrotDnia, TYGODNIE, zakresDni } from './teksty';
  import { szacowaneMinuty, type Trening } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';
  import type { Zapis } from './zapis';

  type Props = {
    treningi: readonly Trening[];
    zapis: Zapis;
    blad: string | null;
    /** Zwraca false, gdy zapis się nie udał. */
    onzmiana: (zmiana: (z: Zapis) => Pick<Zapis, 'plan' | 'szablony'>) => boolean;
  };
  let { treningi, zapis, blad, onzmiana }: Props = $props();

  type Okno =
    | { typ: 'dzien' | 'wybor'; numer: number }
    | { typ: 'wypelnij' | 'szablon' }
    | { typ: 'zastap'; dni: DniPlanu }
    | { typ: 'usun'; szablon: Szablon };

  let dzis = $state(new Date());
  /** O ile tygodni od bieżącego jest ten na ekranie. */
  let przesuniecie = $state(0);
  let okno = $state.raw<Okno | null>(null);
  let nazwaSzablonu = $state('');
  let sprawdzone = $state(false);
  let pobrano = $state(false);

  const plan = $derived(zapis.plan ?? []);
  const szablony = $derived(zapis.szablony ?? []);
  const tydzien = $derived(przesunTydzien(poniedzialek(dzis), przesuniecie));
  const dni = $derived(dniTygodnia(plan, tydzien));
  const gotowe = $derived(zrobione({ poniedzialek: tydzien, dni }, zapis.sesje));
  const poprzedni = $derived(
    doWypelnienia(dniTygodnia(plan, przesunTydzien(tydzien, -1)), treningi),
  );
  const doSzablonu = $derived(doWypelnienia(dni, treningi));
  const miniony = $derived(przesuniecie < 0);
  const moznaWstecz = $derived(przesuniecie > 0 || plan.some(({ poniedzialek: p }) => p < tydzien));
  const nazwaTygodnia = $derived.by(() => {
    if (przesuniecie === 0) return 'Ten tydzień';
    if (przesuniecie === 1) return 'Następny tydzień';
    return miniony ? 'Miniony tydzień' : `Za ${liczbaSlowo(przesuniecie, TYGODNIE)}`;
  });

  const trening = (p: PozycjaPlanu | null | undefined) =>
    treningi.find((t) => t.id === p?.treningId);
  const opis = (t: Trening) => `${szacowaneMinuty(t)} min · ${t.sprzet}`;
  const WSPOLNE = 'Całe ciało ';
  const dniSzablonu = (s: Szablon) => {
    const zaplanowane = s.dni.flatMap((p, i) =>
      p ? [{ dzien: skrotDnia(dataDnia(tydzien, i)), nazwa: trening(p)?.nazwa ?? '' }] : [],
    );
    if (s.id !== 'gotowy-3') return zaplanowane.map(({ dzien }) => dzien).join(' · ');
    // Kolejność zmienia się co tydzień, więc podpis mówi, która się wstawi. Gotowy trening
    // może mieć nazwę zmienioną przez użytkownika; wtedy są pełne nazwy zamiast liter.
    const skrocone = zaplanowane.every(({ nazwa }) => nazwa.startsWith(WSPOLNE));
    const dniZNazwa = zaplanowane.map(
      ({ dzien, nazwa }) => `${dzien} ${skrocone ? nazwa.slice(WSPOLNE.length) : nazwa}`,
    );
    return `${skrocone ? 'Całe ciało: ' : ''}${dniZNazwa.join(' · ')}`;
  };

  function otworz(numer: number) {
    pobrano = false;
    // Zrobiony trening zostaje w planie także po usunięciu; wtedy da się tylko wybrać inny.
    okno = { typ: trening(dni[numer]) ? 'dzien' : 'wybor', numer };
  }

  function ustawDzien(numer: number, pozycja: PozycjaPlanu | null): boolean {
    pobrano = false;
    return onzmiana((z) => ({ plan: zDniem(z.plan ?? [], tydzien, numer, pozycja) }));
  }

  function wybierz(numer: number, { id, nazwa }: Trening) {
    const godzina = dni[numer]?.godzina;
    if (ustawDzien(numer, { treningId: id, nazwa, ...(godzina && { godzina }) })) {
      okno = { typ: 'dzien', numer };
    }
  }

  function zmienGodzine(numer: number, { treningId, nazwa }: PozycjaPlanu, godzina: string) {
    ustawDzien(numer, { treningId, nazwa, ...(godzina && { godzina }) });
  }

  function doKalendarza(t: Trening, numer: number, godzina: string) {
    const poczatek = poczatekTreningu(tydzien, numer, godzina);
    pobierzPlik(
      nazwaWydarzenia(poczatek),
      wydarzenie(t, poczatek, szacowaneMinuty(t), new Date()),
      'text/calendar',
    );
    pobrano = true;
  }

  function wstaw(nowe: DniPlanu) {
    if (onzmiana((z) => ({ plan: zTygodniem(z.plan ?? [], tydzien, nowe) }))) okno = null;
  }

  function wypelnij(nowe: DniPlanu) {
    if (pusty(dni)) wstaw(nowe);
    else okno = { typ: 'zastap', dni: nowe };
  }

  function zapiszSzablon() {
    sprawdzone = true;
    const nazwa = nazwaSzablonu.trim();
    if (nazwa === '') return;
    const nowy = { id: `szablon-${Date.now().toString(36)}`, nazwa, dni: doSzablonu };
    if (onzmiana((z) => ({ szablony: [...(z.szablony ?? []), nowy] }))) okno = null;
  }

  function usunSzablon(id: string) {
    if (onzmiana((z) => ({ szablony: (z.szablony ?? []).filter((s) => s.id !== id) }))) {
      okno = { typ: 'wypelnij' };
    }
  }
</script>

<!-- Strona potrafi leżeć w tle do następnego dnia. -->
<svelte:document onvisibilitychange={() => (dzis = new Date())} />

{#snippet komunikat()}
  {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
{/snippet}

<header>
  <h1 class="naglowek">Plan</h1>
</header>

<div class="tydzien">
  <button
    class="przycisk-kolo"
    aria-label="Poprzedni tydzień"
    disabled={!moznaWstecz}
    onclick={() => (przesuniecie -= 1)}
  >
    <Ikona nazwa="wroc" />
  </button>
  <div class="zakres" aria-live="polite">
    <div class="nadtytul">{nazwaTygodnia}</div>
    <h2>{zakresDni(dataDnia(tydzien, 0), dataDnia(tydzien, 6))}</h2>
  </div>
  <button class="przycisk-kolo" aria-label="Następny tydzień" onclick={() => (przesuniecie += 1)}>
    <Ikona nazwa="dalej" />
  </button>
</div>

<ul class="karta lista">
  {#each dni as p, i (i)}
    {const data = $derived(dataDnia(tydzien, i))}
    {const t = $derived(trening(p))}
    {const nazwa = $derived(t?.nazwa ?? p?.nazwa)}
    {const zrobiony = $derived(gotowe[i] === true)}
    <li>
      {#snippet tresc()}
        <div class={['data', { dzisiaj: przesuniecie === 0 && i === numerDnia(dzis) }]}>
          <div class="liczba">{data.getDate()}</div>
          <div class="skrot">{skrotDnia(data)}</div>
        </div>
        <div class="opis">
          {#if p}
            <div class="nazwa">{nazwa}</div>
            <div class="podpis przygaszony">
              {[t && `${szacowaneMinuty(t)} min`, p.godzina].filter(Boolean).join(' · ')}
            </div>
          {:else if miniony}
            <div class="podpis przygaszony">bez treningu</div>
          {/if}
        </div>
        {#if zrobiony}
          <span class="zrobiony"><Ikona nazwa="zrobione" /></span>
        {:else if !p && !miniony}
          <span class="przygaszony"><Ikona nazwa="plus" /></span>
        {/if}
      {/snippet}
      {#if miniony}
        <div class="wiersz">
          {@render tresc()}
          {#if zrobiony}<span class="tylko-czytnik">zrobiony</span>{/if}
        </div>
      {:else}
        <button
          class="wiersz"
          aria-haspopup="dialog"
          aria-label="{nazwaDnia(data)}: {p
            ? `${nazwa}${zrobiony ? ', zrobiony' : ''}, zmień`
            : 'dodaj trening'}"
          onclick={() => otworz(i)}
        >
          {@render tresc()}
        </button>
      {/if}
    </li>
  {/each}
</ul>

{#if !miniony}
  <button class="przycisk" onclick={() => (okno = { typ: 'wypelnij' })}>Wypełnij tydzień</button>
{/if}

{#if okno?.typ === 'dzien'}
  {const numer = $derived(okno.numer)}
  {const p = $derived(dni[numer])}
  {const t = $derived(trening(p))}
  {#if p && t}
    <Pytanie
      tytul={t.nazwa}
      opis="{dzienTygodnia(dataDnia(tydzien, numer))} · {gotowe[numer]
        ? 'zrobiony'
        : `${szacowaneMinuty(t)} min`}"
      onwroc={() => (okno = null)}
    >
      {#if !gotowe[numer] && (przesuniecie > 0 || numer >= numerDnia(dzis))}
        <Pole
          nazwa="Godzina"
          typ="time"
          wartosc={p.godzina ?? ''}
          onzmiana={(godzina) => zmienGodzine(numer, p, godzina)}
        />
        <button
          class="przycisk"
          disabled={!p.godzina}
          onclick={() => p.godzina && doKalendarza(t, numer, p.godzina)}
        >
          <Ikona nazwa="plan" />Dodaj do kalendarza
        </button>
        <p class="wskazowka przygaszony" role="status">
          {#if pobrano}
            Otwórz pobrany plik, a telefon doda trening do kalendarza.
          {:else if p.godzina}
            Przypomnienie: 15 minut wcześniej albo domyślne Twojego kalendarza.
          {:else}
            Ustaw godzinę, żeby dodać do kalendarza.
          {/if}
        </p>
      {/if}
      {@render komunikat()}
      <button class="przycisk" onclick={() => (okno = { typ: 'wybor', numer })}>
        Zmień trening
      </button>
      <button
        class="przycisk"
        onclick={() => {
          if (ustawDzien(numer, null)) okno = null;
        }}
      >
        Usuń z planu
      </button>
      <button class="przycisk przycisk-glowny" onclick={() => (okno = null)}>Gotowe</button>
    </Pytanie>
  {/if}
{:else if okno?.typ === 'wybor'}
  {const numer = $derived(okno.numer)}
  <Pytanie
    tytul="Wybierz trening"
    opis={dzienTygodnia(dataDnia(tydzien, numer))}
    onwroc={() => (okno = null)}
  >
    {@render komunikat()}
    <ul class="lista">
      {#each treningi as t (t.id)}
        {const pierwsze = $derived(element(t.cwiczenia, 0))}
        <li>
          <button class="wiersz" onclick={() => wybierz(numer, t)}>
            <WierszCwiczenia
              id={wyglad(pierwsze)}
              nazwa={pierwsze.nazwa}
              tytul={t.nazwa}
              podpis={opis(t)}
            />
          </button>
        </li>
      {/each}
    </ul>
    <button class="przycisk" onclick={() => (okno = null)}>Anuluj</button>
  </Pytanie>
{:else if okno?.typ === 'wypelnij'}
  <Pytanie tytul="Wypełnij tydzień" onwroc={() => (okno = null)}>
    {@render komunikat()}
    <button class="przycisk" disabled={pusty(poprzedni)} onclick={() => wypelnij(poprzedni)}>
      Skopiuj poprzedni
    </button>
    <ul class="lista">
      {#each [...gotoweSzablony(poprzedni), ...szablony] as s (s.id)}
        <li class="szablon">
          <button class="wiersz" onclick={() => wypelnij(doWypelnienia(s.dni, treningi))}>
            <div class="opis">
              <div class="nazwa">{s.nazwa}</div>
              <div class="podpis przygaszony">{dniSzablonu(s)}</div>
            </div>
          </button>
          {#if szablony.includes(s)}
            <button
              class="przycisk-kolo"
              aria-label="Usuń szablon {s.nazwa}"
              onclick={() => (okno = { typ: 'usun', szablon: s })}
            >
              <Ikona nazwa="zamknij" />
            </button>
          {/if}
        </li>
      {/each}
    </ul>
    <button
      class="przycisk"
      disabled={pusty(doSzablonu)}
      onclick={() => {
        nazwaSzablonu = '';
        sprawdzone = false;
        okno = { typ: 'szablon' };
      }}
    >
      Zapisz ten jako szablon
    </button>
    <button class="przycisk" onclick={() => (okno = null)}>Anuluj</button>
  </Pytanie>
{:else if okno?.typ === 'zastap'}
  {const nowe = $derived(okno.dni)}
  <Pytanie
    tytul="Zastąpić ten tydzień?"
    opis="Obecny plan tygodnia zniknie. Zrobione treningi zostają w Historii."
    onwroc={() => (okno = null)}
  >
    {@render komunikat()}
    <button class="przycisk przycisk-glowny" onclick={() => wstaw(nowe)}>Zastąp</button>
    <button class="przycisk" onclick={() => (okno = null)}>Zostaw, jak jest</button>
  </Pytanie>
{:else if okno?.typ === 'szablon'}
  <Pytanie
    tytul="Nowy szablon"
    opis="Zapamięta treningi i godziny z tego tygodnia."
    onwroc={() => (okno = null)}
  >
    <Pole
      nazwa="Nazwa"
      wartosc={nazwaSzablonu}
      limit={NAJDLUZSZA_NAZWA}
      podpowiedz="np. Lekki tydzień"
      blad={sprawdzone && nazwaSzablonu.trim() === '' ? 'Wpisz nazwę szablonu.' : null}
      onzmiana={(nazwa) => (nazwaSzablonu = nazwa)}
    />
    {@render komunikat()}
    <button class="przycisk przycisk-glowny" onclick={zapiszSzablon}>Zapisz szablon</button>
    <button class="przycisk" onclick={() => (okno = null)}>Anuluj</button>
  </Pytanie>
{:else if okno?.typ === 'usun'}
  {const szablon = $derived(okno.szablon)}
  <Pytanie
    tytul="Usunąć szablon?"
    opis="„{szablon.nazwa}” zniknie z listy. Plan tygodni się nie zmieni."
    onwroc={() => (okno = null)}
  >
    {@render komunikat()}
    <button class="przycisk przycisk-glowny" onclick={() => (okno = { typ: 'wypelnij' })}>
      Zostaw, jak jest
    </button>
    <button class="przycisk" onclick={() => usunSzablon(szablon.id)}>Usuń szablon</button>
  </Pytanie>
{/if}

<style>
  .naglowek {
    padding: var(--odstep-xs);
  }

  .tydzien {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--odstep-s);
  }

  .zakres {
    text-align: center;
  }

  .zakres h2 {
    margin-top: var(--odstep-xs);
    font-size: 18px;
    font-weight: 600;
  }

  .karta {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  .karta > li {
    padding: var(--odstep-xs) 0;
  }

  .wiersz {
    width: 100%;
    min-width: 0;
    min-height: 48px;
    padding: 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
    background: none;
    text-align: left;
  }

  button.wiersz:active {
    opacity: 0.75;
  }

  /* Wzór: data w Historii. */
  .data {
    width: 44px;
    flex-shrink: 0;
    text-align: center;
  }

  .data .liczba {
    font-size: 20px;
  }

  .skrot {
    color: var(--kolor-przygaszony);
    font-size: 11px;
    text-transform: uppercase;
  }

  .dzisiaj,
  .dzisiaj .skrot,
  .zrobiony {
    color: var(--kolor-akcent);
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
    font-size: 13px;
  }

  .szablon {
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
  }

  .szablon .przycisk-kolo {
    background: var(--kolor-pole);
  }

  .wskazowka {
    text-align: center;
    font-size: 13px;
  }
</style>
