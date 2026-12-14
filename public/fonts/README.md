# Fonts

Self-hosted, loaded by `src/app/fonts.ts` through `next/font/local`. Both are licensed under the
SIL Open Font License 1.1 (license texts sit next to the files, as the license requires).

| File                            | Family and face                     | Source                                              |
| ------------------------------- | ----------------------------------- | --------------------------------------------------- |
| `markazi-text.woff2`            | Markazi Text, variable weight 400 to 700 | google/fonts `ofl/markazitext/MarkaziText[wght].ttf` |
| `scheherazade-new-400.woff2`    | Scheherazade New Regular            | google/fonts `ofl/scheherazadenew/ScheherazadeNew-Regular.ttf` |
| `scheherazade-new-700.woff2`    | Scheherazade New Bold               | google/fonts `ofl/scheherazadenew/ScheherazadeNew-Bold.ttf` |

Each file is one subset covering Persian and Arabic script, basic Latin and the punctuation the
site uses. `next/font/local` cannot declare a `unicode-range` per file, so the subset is a single
file per face instead of several range files.

The subset is deliberately lean, because fonts are the heaviest asset on a page (about 161 KB for
the three faces, down from 231 KB with the full Arabic presentation-form blocks and every layout
feature). It keeps everything Persian text needs and drops what it does not: the legacy Arabic
presentation-form blocks (browsers shape from the base letters), and stylistic or script-specific
layout features. Three presentation-form characters real Persian text uses are kept: ﷼ (Rial
sign), ﷲ and ﷺ.

## Reproduce

```bash
pip install fonttools brotli
UNI="U+0020-007E,U+00A0,U+00AB,U+00B7,U+00BB,U+0600-06FF,U+200C-200F,U+2010-2015,U+2018-201D,U+2026,U+FEFF,U+FDF2,U+FDFA,U+FDFB,U+FDFC"
FEATS="ccmp,locl,rlig,liga,clig,calt,rclt,isol,init,medi,fina,fin2,fin3,med2,curs,kern,mark,mkmk,dist,abvm,blwm,abvs,blws,rtlm,mset"
pyftsubset MarkaziText[wght].ttf --unicodes="$UNI" --layout-features="$FEATS" --flavor=woff2 --no-hinting --desubroutinize --output-file=markazi-text.woff2
```

Same command for the two Scheherazade files (their source TTFs are in the same `google/fonts`
folder). `locl` is kept on purpose: it selects the Persian digit shapes for `lang="fa"`.

## Verification (done once, contract section 7.4)

Shaped with HarfBuzz (`uharfbuzz`, script `Arab`, language `fa`, right to left) against the
original unsubsetted fonts. Glyph clusters, advances and offsets were **identical** for these
strings, at weights 400 and 700 for Markazi Text and for both Scheherazade New faces: a sentence
with half-spaces (ZWNJ), the digits ۰ to ۹ and ۱۴۰۵, « » ؛ ؟ ، and ·, پ چ ژ گ ک ی with vowel
marks, mixed Persian and Latin, ﷼ ﷲ ﷺ, and a line of verse.

Scheherazade New contains the ZWNJ (half-space) glyph. **Markazi Text has no glyph for U+200C in
its source font.** Browsers hide it as a default-ignorable character, so half-spaces in titles
should still render correctly, but this must be looked at once in a real browser (branch 2 builds
the pages that show it).
