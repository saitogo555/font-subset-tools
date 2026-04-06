# Font Subset Tools

ブラウザ上で完結するフォントサブセットツールです。  
サーバーへのアップロードは不要で、すべての処理がクライアントサイドで行われます。

**👉 [Font Subset Tools を使う](https://saitogo555.github.io/font-subset-tools/)**

## 機能

- **フォントのサブセット化** — フォントファイルから必要な文字だけを抽出し、ファイルサイズを大幅に削減
- **複数の入力フォーマット対応** — TTF・OTF・WOFF・WOFF2 形式に対応
- **複数の出力フォーマット対応** — TTF / WOFF / WOFF2 形式で出力可能
- **豊富なプリセット文字セット**
  - 日本語：ひらがな、カタカナ、半角カナ、常用漢字、JIS第一水準、JIS第二水準
  - ラテン文字：英小文字、英大文字、数字、ASCII記号、全角英数
  - 記号・その他：全角記号、CJK句読点、罫線、ギリシャ文字、キリル文字、矢印、数学記号
- **カスタム文字入力** — プリセット以外の任意の文字を追加指定可能
- **完全クライアントサイド処理** — サーバーへのファイル送信なし、プライバシー安全

## 技術スタック

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [opentype.js](https://opentype.js.org/) — フォントの解析・サブセット化
- [wawoff2](https://github.com/nicolo-ribaudo/nicolo-nicolo-nicolo-nicolo-nicolo-nicolo-wawoff2) — WOFF2 圧縮・展開 (WebAssembly)

## 開発

```bash
# 依存パッケージのインストール
bun install

# 開発サーバーの起動
bun run dev

# プロダクションビルド
bun run build

# ビルド結果のプレビュー
bun run preview
```

## ライセンス

MIT
