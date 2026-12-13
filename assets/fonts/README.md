# Self-hosted web fonts

These fonts were downloaded from Google Fonts and are served from worddex.io so pages don't wait on a second site before showing text. All four are licensed under the SIL Open Font License 1.1 (https://openfontlicense.org).

- DM Sans: Copyright 2014 The DM Sans Project Authors
- Nunito: Copyright 2014 The Nunito Project Authors
- Zen Kaku Gothic New: Copyright 2021 The Zen Kaku Gothic Project Authors
- Noto Sans KR: Copyright 2014-2021 Adobe

The Latin @font-face rules are at the top of assets/site.css. Japanese pages also load assets/fonts/ja.css and Korean pages load assets/fonts/ko.css. Each file covers one unicode-range slice, so a page downloads only the slices it uses.
