// Worldwide school-year names, made from one list (src/data/world.json).
import world from '../data/world.json';

export const countries = world.countries;

export function levelIn(code: string, grade: number) {
  const c = countries.find((x) => x.code === code)!;
  return `${c.word} ${grade + c.shift}`;
}

// "Year 6 (UK), Year 5 (Australia), Class 5 (India)"
export function sameLevelText(grade: number) {
  return ['UK', 'AU', 'IN'].map((k) => `${levelIn(k, grade)} (${countries.find((c) => c.code === k)!.name})`).join(', ');
}

export function shortTitleBit(grade: number) {
  return `${levelIn('UK', grade)} UK, ${levelIn('IN', grade)} India`;
}

export function worldLine(grade: number) {
  return `<p class="fns-world" data-grade="${grade}" style="margin:-4px 0 14px;font-size:15px;color:#475569">` +
    `<span class="fns-world-txt">Same level as ${sameLevelText(grade)}.</span> ` +
    `<a href="/grade-comparison/">Compare school grades by country</a></p>`;
}
