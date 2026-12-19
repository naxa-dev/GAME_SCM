/** Picks the right Korean particle: josa('용', '을', '를') -> "용을". */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasFinal = code >= 0 && code <= 11171 ? code % 28 !== 0 : /[013678lmnr]$/i.test(word);
  return `${word}${hasFinal ? withFinal : withoutFinal}`;
}

/** 로/으로: a final ㄹ takes 로, like no final at all. josaRo('일섬') -> "일섬으로", josaRo('불길') -> "불길로" */
export function josaRo(word: string): string {
  // Quotes around a name don't change how it is read
  const bare = word.replace(/['"’”」』]+$/, '');
  const code = bare.charCodeAt(bare.length - 1) - 0xac00;
  let needsEu: boolean;
  if (code >= 0 && code <= 11171) needsEu = code % 28 !== 0 && code % 28 !== 8;
  else needsEu = /[036mn]$/i.test(bare);
  return `${word}${needsEu ? '으로' : '로'}`;
}
