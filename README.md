# stockbank

図を動かして株式投資を学び、自分の銘柄の計算まで行える教材。

**[教材を開く](https://yossibank.github.io/stockbank/)**

![HTML・CSS・JavaScript・GitHub Pages](docs/images/tech.svg)

## ✨ 機能

| つながりの地図 | 13 章の学習 |
| --- | --- |
| ![パン屋の売る数や金利を動かすと株価まで変わる画面](docs/images/map.png) | ![つまみを動かすと、利益と期待の四角形で株価が変わる章の画面](docs/images/chapter.png) |

| 売買の練習 | 自分の銘柄 |
| --- | --- |
| ![仮想の 100 万円で売買する画面](docs/images/trade.png) | ![実在の会社の数字を入れて割高さを計算する画面](docs/images/stock.png) |

| 画面 | できること |
| --- | --- |
| [つながり](https://yossibank.github.io/stockbank/#home) | 売る数・費用・金利から、株価と配当までの変化を見る |
| [判断の練習](https://yossibank.github.io/stockbank/#cases) | 本番で迷う 12 の場面で、行動を選ぶ |
| [売買の練習](https://yossibank.github.io/stockbank/#trade) | 仮想の 100 万円で 120 日間、損切りと理由を決めて売買する |
| [自分の銘柄](https://yossibank.github.io/stockbank/#my) | 割高さ・3 つの筋書き・買う株数を計算し、投資メモにする |
| [決算と手順](https://yossibank.github.io/stockbank/#guide) | 決算短信の見本を読み、最初の 1 株までの手順を確かめる |
| [本で読む](https://yossibank.github.io/stockbank/book/) | 13 章・実践編・付録を、手計算・実例・演習・出典付きの文章で深める。読んだ節に印が付き、続きから開ける |
| [用語](https://yossibank.github.io/stockbank/#words) | 105 語を検索し、計算の図で確かめる |
| [AI 助手](https://yossibank.github.io/stockbank/#helper) | 開示と優待の整理を AI に頼む文を作る |

## 🗺️ 全体像

```mermaid
flowchart LR
  W[words.js<br>用語] --> A[app.js<br>画面]
  P[parts.js<br>図と計算の部品] --> C[ch/01〜13.js<br>章の内容]
  C --> A
  K[cases.js<br>判断の場面] --> A
  E[engine.js<br>売買の計算] --> A
  A --> G[GitHub Pages]
  P --> B[book/*.html<br>本のページ]
  R[progress.js<br>読んだ所の記録] --> A
  R --> B
  W --> B
  J[book.js<br>目次と番号] --> B
  B --> G
```

| 直したいもの | 場所 |
| --- | --- |
| 章の文・図・計算機 | `site/js/ch/` |
| 本の文・図 | `site/book/01.html`〜`13.html`、`practice-01.html`〜`practice-05.html`（値段の計算は `value.js`）、`appendix.html` |
| 本の目次・番号・紙面・余白の用語 | `site/book/book.js`、`site/book/book.css` |
| 本の章の扉の図 | `site/book/door.js` |
| 本の中の検索 | `site/book/search.js` |
| 本の章の名前と、読んだ所の記録 | `site/js/progress.js` |
| 図の部品 | `site/js/parts.js` |
| 色と余白 | `site/style.css` |
| 用語 | `site/js/words.js` |
| 自動の確認 | `tests/` |

## 💻 実行環境

| 使う場面 | 要るもの |
| --- | --- |
| 教材を開く | 新しい版の Chrome・Safari・Edge・Firefox |
| 確認を流す | Node.js 22 以上、Python 3、Google Chrome |

## 🚀 使い方

```sh
make serve   # http://127.0.0.1:8000 で開く
make verify  # 計算と全画面を確かめる
```

## 🎯 13 章で学ぶこと

| 章 | 学ぶこと | 動かす図 | 計算機 |
| --- | --- | --- | --- |
| [1. 株と会社](https://yossibank.github.io/stockbank/#ch-1) | 持ち分、時価総額、分割と増資 | 会社を分けた円 | 会社の値段と持ち分 |
| [2. 株価](https://yossibank.github.io/stockbank/#ch-2) | EPS、PER、織り込み | 利益 × 期待の四角形 | 値動きの理由を分ける |
| [3. 注文](https://yossibank.github.io/stockbank/#ch-3) | 成行、指値、逆指値 | 売りと買いの列 | 注文の見えない費用 |
| [4. チャート](https://yossibank.github.io/stockbank/#ch-4) | ろうそく足、移動平均 | 1 日の動きと 1 本の足 | 損切りの場所 |
| [5. 利益](https://yossibank.github.io/stockbank/#ch-5) | 損益計算書、固定費 | 売上から引く階段 | 利益率の 3 年の向き |
| [6. 現金](https://yossibank.github.io/stockbank/#ch-6) | 貸借対照表、キャッシュフロー | 利益と現金の水そう | 配当を払う余裕 |
| [7. 割高さ](https://yossibank.github.io/stockbank/#ch-7) | PER、PBR、ROE の関係 | 株価が前提にする坂道 | 必要な成長率の逆算 |
| [8. 配当と優待](https://yossibank.github.io/stockbank/#ch-8) | 配当、自社株買い、優待 | 利益の 3 本の流れ | 本当の利回り |
| [9. 金利・円・景気](https://yossibank.github.io/stockbank/#ch-9) | 業種ごとの影響 | 風向きの表 | 円の動きと利益 |
| [10. 分散](https://yossibank.github.io/stockbank/#ch-10) | 相関、割合の決め方 | 重ねた値動きの線 | 1 社の下落の傷 |
| [11. 積立](https://yossibank.github.io/stockbank/#ch-11) | 複利、手数料、投資信託 | 元本と増えた分の棒 | 目標に要る積立額 |
| [12. 株数](https://yossibank.github.io/stockbank/#ch-12) | 損切り、期待値、心のクセ | 失う額の四角形 | 買う株数 |
| [13. 税金と NISA](https://yossibank.github.io/stockbank/#ch-13) | 口座、損益通算、繰越 | 口座ごとの手取り | 売った後の手取り |

## ⚠️ 注意

- 学ぶための教材であり、特定の株をすすめるものではない。
- 例に出す会社と株価は架空である。本で実在の統計や会社の数字を使う所には、出典を付けた。
- 入力した内容は、開いたブラウザの中だけに残る。
- 制度と税金の説明は 2026 年 12 月に書いた。使う前に[金融庁](https://www.fsa.go.jp/policy/nisa2/)と[国税庁](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1463.htm)で確かめる。
