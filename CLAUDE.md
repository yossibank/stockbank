# stockbank

株式投資を学ぶ静的な Web 教材。人向けの入口は [README.md](README.md)。

## 作業の進め方

| 場面 | 決まり |
| --- | --- |
| 変更した | `make verify` を通す。PR では GitHub Actions も同じものを回す |
| main に入った | `pages.yml` が `site/` を GitHub Pages に出す |
| README の画面が古くなった | `docs/images/` の画像を撮り直す |

## コードの書き方

| 決まり | 中身 |
| --- | --- |
| ビルドしない | 素の HTML・CSS・JavaScript で書く。`site/` をそのまま公開する |
| 章の形 | 1 章 1 ファイルで `chapter({...})` を呼ぶ。`fig` は動かす図、`base`・`adv`・`prac` は基礎・応用・実践、`calc` は計算機 |
| 図 | `parts.js` の部品を使い、渡された幅で描く |
| 用語 | 本文の `[[用語]]` は `words.js` にある名前だけを使う |
| 色 | `style.css` の `:root` の変数を使う。上がるは赤、下がるは青 |
| 保存 | `localStorage` の `kabu-lab` に残す。項目の名前を変える時は、前の値も読めるようにする |

## 内容の書き方

- 会社と株価は架空にし、架空だと画面に書く。
- 仮定や目安の数字には、仮定や目安だと添える。
- 制度の数字は、公式のページで確かめてから直す。
