# AI手順書 — 株式会社EVEONE 公式サイト

> **使い方：** Cursor などのAIに編集を頼む前に、このファイルを読み込ませてください（Cursorは `.cursorrules` を自動で読みます。中身は同じです）。
> そのうえで「○○を変更して」と日本語で指示を出してください。
>
> 2026年12月：デザインを黒×金（案I PANORAMA）に変更し、この手順書も新しい内容に書き換えました。

このファイルは、CursorなどのAIがこのサイトを編集するときに必ず守るルールです。
編集者（代表 前田）が日本語で指示を出します。指示がない部分は変えないでください。

---

## 最重要ルール（必ず守る）

1. **これは「会社のホームページ」です。商品販売サイトではありません。**
   主役は会社（株式会社EVEONE）。商品は事業の一つとして紹介する位置づけです。
2. **文章・項目・並び順・リンク先・画像は、指示がない限り一字一句変えない。**
   見た目（CSS）の調整を頼まれたときも、HTMLの文章には触れない。
3. **「UVカット」「紫外線」「SPF」「日焼け止め（効果）」などの表記は絶対に書かない。**（効果が実証されていないため）
   効能をうたう新しい文章を勝手に足さない。
4. デザインは **黒×金（案I PANORAMA）** で統一する。白背景・赤のアクセントには戻さない。
5. ヘッダー・フッター・メニューは **全ページ同じ** にする。1ページだけ変えない。

---

## サイト情報

- 公開URL：https://eveoneonline.com/
- GitHub：eveonecontact-eng/vvcreame（main にプッシュすると Cloudflare Pages が自動で公開）
- 技術：素のHTML / CSS / JavaScript（フレームワーク・ビルドなし）

## ファイル構成

```
index.html       トップ（写真ギャラリー → PICK UP → BRAND → PRODUCTS → NEWS → Online Store → FOLLOW US）
business.html    会社概要（事業内容・企業理念・MVV・創業ストーリー・会社詳細）
officers.html    役員紹介
products.html    商品（VV CREAM の詳細・使用前後・使い方）
news.html        お知らせ一覧
contact.html     お問い合わせ（Googleフォーム・公式LINE）
privacy.html     プライバシーポリシー（内容を変えるときは社長の確認を取る。末尾の制定日／改定日も更新）
404.html         存在しないURLを開いたときのページ（リンクは / から始まる絶対パスで書く）
sitemap.xml      Google向けのページ一覧（ページを増やしたら追加する）
robots.txt       検索エンジン・AIへの案内（全体を許可）
assets/css/style.css   全ページ共通の見た目（色・フォントの変数はここ）
assets/css/pages.css   サブページ専用の見た目
assets/js/main.js      写真ギャラリーの自動スクロール・スマホメニュー・ふわっと表示
assets/images/         画像
```

---

## デザインルール（黒×金）

### 色（style.css の :root で管理。色を変えるときは変数の値だけを変える）
| 用途 | 変数 | 値 |
|---|---|---|
| 背景 | `--color-bg` | `#0E0D0C` |
| 交互の背景 | `--color-bg-muted` | `#131210` |
| カード | `--color-card` / `--color-card-strong` | `#161513` / `#1C1A17` |
| 本文 | `--color-text` | `#ECE7DE`（真っ白 #FFF は使わない） |
| 説明文 | `--color-text-soft` | `#CFC9BD` |
| 補足・日付 | `--color-text-light` | `#A9A295` |
| 金 | `--color-accent` | `#C9A870`（見出しの英字・大事なボタンだけに。使いすぎない） |
| フッター | `--color-footer-bg` | `#090908` |

### フォント
- 英字：`Jost`（細め 300〜400、字間を広く）
- 日本語：`Noto Sans JP`（本文は 300）
- 見出しは「金の小さな英字（例：PRODUCTS）＋ グレーの日本語（例：商品紹介）」を中央そろえで

### 形
- カード・写真：角丸 12px（写真ギャラリーは 8px）
- ボタン：ピル型（`border-radius: 999px`）
  - `.btn-outline` 細い枠線 / `.btn-filled` 金の塗り（ECサイトへのボタンなど）
- セクションの上下余白は広く取る（PCで 110px）。詰めない

### ヘッダー
- 中央に「株式会社EVEONE」、その下に横並びのメニュー（`.header-nav`）
- 表示中のページのリンクに `aria-current="page"` を付ける（金の下線が出る）
- スマホ（768px以下）は ≡ ボタンで全画面メニュー（`.fullscreen-nav`）

---

## よくある編集

### お知らせを追加（index.html と news.html の両方）
```html
<li class="news-item">
  <time class="news-date" datetime="2026-05-01">2026.05.01</time>
  <span class="news-tag">INFO</span>
  <a href="news.html" class="news-title">タイトル</a>   ← news.html では <h3 class="news-title">
</li>
```

### PICK UP（トップの告知）を差し替え
index.html の `.section-pickup` 内の画像・題名・日付・説明だけを書き換える。

### 新しいページを追加
既存のサブページ（例：officers.html）をコピーし、全ページの `.header-nav`・`.fullscreen-nav`・`.footer-nav` にリンクを足す。

### 画像
`assets/images/` に入れて `src` を書き換え、`alt` も必ず付ける。最初に見える画像以外は `loading="lazy"`。

---

## 公開手順
0. **style.css・pages.css・main.js を変えたときは、6ページすべての読み込み部分の版番号を新しい日付にする**
   （例：`assets/css/style.css?v=20261229` → `?v=20270110`）。
   CSSはブラウザに4時間保存されるため、番号を変えないとお客様の画面に古い見た目が残ります。
1. 編集して保存
2. Cursorの「ソース管理」で変更を確認 → メッセージを書いて Commit → Sync（Push）
3. 1〜2分で https://eveoneonline.com/ に反映
