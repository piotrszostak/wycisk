<script lang="ts">
  import { untrack } from 'svelte';
  import { bladCwiczenia, NAJDLUZSZA_NAZWA, NAJDLUZSZA_WSKAZOWKA, PIERWSZE_ILE } from './kreator';
  import Opcje from './Opcje.svelte';
  import Pole from './Pole.svelte';
  import Pytanie from './Pytanie.svelte';
  import { PARTIE, type Cwiczenie, type Rodzaj, type WlasneCwiczenie } from './treningi';

  type Props = {
    cwiczenie: WlasneCwiczenie;
    blad: string | null;
    onzapisz: (c: WlasneCwiczenie) => void;
    onwroc: () => void;
  };
  let { cwiczenie, blad, onzapisz, onwroc }: Props = $props();

  const RODZAJE: readonly { nazwa: string; rodzaj: Rodzaj }[] = [
    { nazwa: 'Powtórzenia', rodzaj: 'powtorzenia' },
    { nazwa: 'Czas', rodzaj: 'czas' },
  ];
  const SPRZET: readonly { nazwa: string; hantle: Cwiczenie['hantle']; guma?: true }[] = [
    { nazwa: 'Bez sprzętu', hantle: 0 },
    { nazwa: '1 hantel', hantle: 1 },
    { nazwa: '2 hantle', hantle: 2 },
    { nazwa: 'Guma', hantle: 0, guma: true },
  ];

  let c = $state.raw(untrack(() => cwiczenie));
  let sprawdzone = $state(false);
  const nowe = $derived(cwiczenie.nazwa === '');

  function zmienSprzet(nazwa: string) {
    const wybrany = SPRZET.find((s) => s.nazwa === nazwa);
    if (!wybrany) return;
    const zmienione = { ...c, hantle: wybrany.hantle };
    delete zmienione.guma;
    c = wybrany.guma ? { ...zmienione, guma: true } : zmienione;
  }

  function zapisz() {
    sprawdzone = true;
    if (!bladCwiczenia(c)) onzapisz(c);
  }
</script>

<Pytanie
  tytul={nowe ? 'Nowe ćwiczenie' : 'Zmień ćwiczenie'}
  opis={nowe
    ? 'Zamiast ludzika będzie pierwsza litera nazwy.'
    : 'Zmiana wejdzie do wszystkich treningów z tym ćwiczeniem.'}
  {onwroc}
>
  <Pole
    nazwa="Nazwa"
    wartosc={c.nazwa}
    limit={NAJDLUZSZA_NAZWA}
    podpowiedz="np. Pajacyki"
    blad={sprawdzone && bladCwiczenia(c) ? 'Wpisz nazwę ćwiczenia.' : null}
    onzmiana={(nazwa) => (c = { ...c, nazwa })}
  />
  <div>
    <Opcje
      nazwa="Partia"
      opcje={PARTIE}
      wybrana={c.partia}
      onwybor={(nazwa) => (c = { ...c, partia: PARTIE.find((p) => p === nazwa) ?? c.partia })}
    />
    <Opcje
      nazwa="Rodzaj"
      opcje={RODZAJE.map((r) => r.nazwa)}
      wybrana={RODZAJE.find((r) => r.rodzaj === c.rodzaj)?.nazwa}
      onwybor={(nazwa) => {
        const rodzaj = RODZAJE.find((r) => r.nazwa === nazwa)?.rodzaj ?? c.rodzaj;
        c = { ...c, rodzaj, ile: PIERWSZE_ILE[rodzaj] };
      }}
    />
    <Opcje
      nazwa="Sprzęt"
      opcje={SPRZET.map((s) => s.nazwa)}
      wybrana={SPRZET.find((s) => s.hantle === c.hantle && s.guma === c.guma)?.nazwa}
      onwybor={zmienSprzet}
    />
  </div>
  <Pole
    nazwa="Wskazówka"
    wartosc={c.wskazowka}
    limit={NAJDLUZSZA_WSKAZOWKA}
    podpowiedz="opcjonalnie"
    onzmiana={(wskazowka) => (c = { ...c, wskazowka })}
  />
  {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
  <button class="przycisk przycisk-glowny" onclick={zapisz}>
    {nowe ? 'Dodaj ćwiczenie' : 'Zapisz'}
  </button>
  <button class="przycisk" onclick={onwroc}>Anuluj</button>
</Pytanie>
