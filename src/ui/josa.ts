/** Picks the right Korean particle: josa('용', '을', '를') -> "용을". */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasFinal = code >= 0 && code <= 11171 ? code % 28 !== 0 : /[013678lmnr]$/i.test(word);
  return `${word}${hasFinal ? withFinal : withoutFinal}`;
}
