/** Ruch między ekranem a objaśnieniami. Te same animacje grają do przodu, do tyłu i pod palcem. */

/** Elementy ekranu pod spodem, z których wyjeżdżają nazwa i ludzik. */
export type Zrodla = { nazwa: HTMLElement; ludzik: HTMLElement };

type Czesci = Zrodla & {
  tlo: HTMLElement;
  /** Tekst i „Zamknij” pod ludzikiem. */
  pod: HTMLElement;
  /** To, co na górze tylko się pojawia. */
  znaki: readonly HTMLElement[];
};

const CZAS = 280;

/** `droga`: jaka część drogi do zamknięcia minęła (0–1), `predkosc`: px/ms, dodatnia w dół,
    `postoj`: ile milisekund przed puszczeniem palec się nie ruszał, `przesuniecie`: px od dotknięcia. */
export function czyZamknac(palec: {
  droga: number;
  predkosc: number;
  postoj: number;
  przesuniecie: number;
}): boolean {
  // Samo stuknięcie, np. drugie z podwójnego, gdy objaśnienia dopiero się otwierają.
  if (Math.abs(palec.przesuniecie) < 8) return false;
  const predkosc = palec.postoj > 100 ? 0 : palec.predkosc;
  return predkosc > 0.5 || (palec.droga > 0.35 && predkosc > -0.5);
}

/** Sam tekst, bo nagłówek ma szerokość całego wiersza. */
function poleTekstu(el: HTMLElement): DOMRect {
  const zakres = document.createRange();
  zakres.selectNodeContents(el);
  return zakres.getBoundingClientRect();
}

const rozmiarPisma = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize);

export function przejscie(zrodla: Zrodla, czesci: Czesci) {
  const napisZ = poleTekstu(zrodla.nazwa);
  const napisDo = poleTekstu(czesci.nazwa);
  /** O ile pikseli palec przesuwa nazwę od otwartych objaśnień do zamkniętych. */
  const dystans = Math.max(140, napisZ.top - napisDo.top);
  const animacje: Animation[] = [];
  /** Od 0 (widać ekran pod spodem) do 1 (objaśnienia na miejscu). */
  let miejsce = 0;

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ruch = (el: HTMLElement, klatki: Keyframe[], easing = 'ease-out') => {
      const animacja = el.animate(klatki, { duration: CZAS, fill: 'both', easing });
      animacja.pause();
      animacje.push(animacja);
    };
    const pole = czesci.nazwa.getBoundingClientRect();
    czesci.nazwa.style.transformOrigin = `${napisDo.left - pole.left}px ${napisDo.top - pole.top}px`;
    const skala = rozmiarPisma(zrodla.nazwa) / rozmiarPisma(czesci.nazwa);
    ruch(czesci.nazwa, [
      {
        transform: `translate(${napisZ.left - napisDo.left}px, ${napisZ.top - napisDo.top}px) scale(${skala})`,
      },
      { transform: 'none' },
    ]);

    const a = zrodla.ludzik.getBoundingClientRect();
    const b = czesci.ludzik.getBoundingClientRect();
    czesci.ludzik.style.transformOrigin = '0 0';
    ruch(czesci.ludzik, [
      {
        transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`,
      },
      { transform: 'none' },
    ]);

    ruch(czesci.tlo, [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], 'linear');
    for (const znak of czesci.znaki) ruch(znak, [{ opacity: 0 }, { opacity: 1 }]);
    const nizej = { transform: 'translateY(64px)', opacity: 0 };
    ruch(czesci.pod, [nizej, { ...nizej, offset: 0.3 }, { transform: 'none', opacity: 1 }]);
  }
  const [pierwsza] = animacje;

  const postep = () => (pierwsza ? Number(pierwsza.currentTime) / CZAS : miejsce);

  function graj(cel: 0 | 1, naKoniec?: () => void) {
    miejsce = cel;
    // Animacja stojąca już u celu po play() przeskoczyłaby na drugi koniec i zagrała od nowa.
    if (!pierwsza || postep() === cel) {
      naKoniec?.();
      return;
    }
    pierwsza.onfinish = naKoniec ?? null;
    for (const animacja of animacje) {
      animacja.playbackRate = cel === 1 ? 1 : -1;
      animacja.play();
    }
  }

  return {
    dystans,
    postep,
    otworz: () => graj(1),
    zamknij: (naKoniec: () => void) => graj(0, naKoniec),
    /** Zatrzymuje ruch w podanym miejscu, np. pod palcem. */
    ustaw(gdzie: number) {
      miejsce = gdzie;
      for (const animacja of animacje) {
        animacja.pause();
        animacja.currentTime = gdzie * CZAS;
      }
    },
    anuluj() {
      for (const animacja of animacje) animacja.cancel();
    },
  };
}
