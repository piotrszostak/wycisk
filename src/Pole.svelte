<script lang="ts">
  type Props = {
    nazwa: string;
    wartosc: string;
    typ?: 'text' | 'time';
    limit?: number;
    podpowiedz?: string;
    blad?: string | null;
    onzmiana: (tekst: string) => void;
  };
  let { nazwa, wartosc, typ = 'text', limit, podpowiedz, blad = null, onzmiana }: Props = $props();
  const id = $props.id();
</script>

<div>
  <label class="kafelek">
    <span class="nazwa przygaszony">{nazwa}</span>
    <input
      type={typ}
      value={wartosc}
      maxlength={limit}
      placeholder={podpowiedz}
      autocomplete="off"
      aria-invalid={blad !== null}
      aria-describedby={blad ? id : undefined}
      oninput={(e) => onzmiana(e.currentTarget.value)}
    />
  </label>
  {#if blad}<p {id} class="blad" role="alert">{blad}</p>{/if}
</div>

<style>
  label {
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
    padding-block: 0;
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--kolor-tekst);
    outline-offset: 2px;
  }

  .nazwa {
    font-size: 13px;
  }

  input {
    flex: 1;
    min-width: 0;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    outline: none;
    font-size: 16px;
  }

  input::placeholder {
    color: var(--kolor-przygaszony);
  }

  .blad {
    margin-top: var(--odstep-s);
    padding-inline: var(--odstep-l);
  }
</style>
