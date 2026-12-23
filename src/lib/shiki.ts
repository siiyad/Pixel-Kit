import { codeToHtml, type BundledLanguage, type ThemeRegistration } from 'shiki';

const PIXEL_KIT_DARK: ThemeRegistration = {
  name: 'pixel-kit-obsidian',
  type: 'dark',
  bg: '#080412',
  fg: '#e6e1f7',
  settings: [
    { settings: { background: '#080412', foreground: '#e6e1f7' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#6c648a', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control'], settings: { foreground: '#b794ff' } },
    { scope: ['string', 'string.template', 'punctuation.definition.string'], settings: { foreground: '#7ce8c8' } },
    { scope: ['constant.numeric', 'constant.language', 'constant.other'], settings: { foreground: '#f6ad7b' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: '#93c5fd' } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: '#c4b5fd' } },
    { scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: '#f472b6' } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: '#c4b5fd' } },
    { scope: ['variable', 'variable.other'], settings: { foreground: '#f1eefc' } },
    { scope: ['punctuation', 'meta.brace'], settings: { foreground: '#8f87ad' } },
    { scope: ['support.type.property-name.css', 'support.type.property-name.json'], settings: { foreground: '#93c5fd' } },
    { scope: ['support.constant.property-value.css'], settings: { foreground: '#7ce8c8' } },
  ],
};

export async function highlightCode(code: string, lang: BundledLanguage): Promise<string> {
  return codeToHtml(code, {
    lang,
    theme: PIXEL_KIT_DARK,
  });
}
