# アーキテクチャ

## 全体構成

DOPASTOREはReactとViteで構成する静的な模擬ショッピングサービスです。検索、カート操作、模擬購入はブラウザー内で処理します。バックエンドAPI、データベース、認証、決済サービスは実装していません。

```text
GitHub Actions
  npm ci → npm run build → dist/ → GitHub Pages
                                      ↓ 配信
ブラウザー
  index.html → Reactアプリ
                   ├─ catalog.jsonを取得
                   ├─ 同じ配信元の商品画像を表示
                   ├─ URLハッシュで画面を切り替え
                   └─ localStorageにお気に入り・カートを保存
```

## 技術構成

| 要素 | 構成 |
| --- | --- |
| UI | React / React DOM 19系 |
| 開発サーバー・ビルド | Vite 6系 |
| 言語 | JavaScript、JSX、CSS |
| 状態管理 | ReactのuseState、useEffect、useRef |
| ページ切り替え | location.hashとhashchangeイベント |
| 永続化 | ブラウザーのlocalStorage |
| 配信 | GitHub ActionsによるGitHub Pagesへの静的配信 |

依存関係の指定は `package.json`、解決済みバージョンは `package-lock.json` を参照してください。

## ファイルの責務

| ファイル | 責務 |
| --- | --- |
| `index.html` | 日本語ページのメタ情報、Reactのマウント先、エントリーポイント |
| `src/main.jsx` | App、カタログ取得、検索・並び替え、お気に入り、商品詳細、画面とカートの状態管理 |
| `src/shopping.jsx` | カート復元、数量上限、カート・購入確認・購入完了の表示 |
| `src/store-ui.jsx` | アセットURLの解決、円表示、SVGアイコン、画像のタイル表示 |
| `src/styles.css` | 共通スタイル、レスポンシブ表示、完了演出、フォーカス表示 |
| `public/catalog.json` | カテゴリー、商品、ピックアップのデータ |
| `public/images/` | 配信用の画像 |
| `vite.config.js` | 相対ベースパスとJSX自動変換の設定 |
| `.github/workflows/pages.yml` | ビルドとGitHub Pagesへのデプロイ |

## 起動と更新

1. localStorageからお気に入りとカートを復元し、ハッシュから初期画面を決定します。
2. `assetUrl('catalog.json')` をfetchします。取得待ちと失敗時には専用メッセージを表示します。
3. 取得した商品から表示対象、お気に入り件数、カート明細、合計を計算します。
4. お気に入りとカートの変更をそれぞれlocalStorageに書き込みます。
5. 模擬購入の完了時には点数と合計をメモリーに記録し、カートを空にして完了画面に切り替えます。

取得失敗時は商品一覧の「再読み込み」で再試行できます。fetchはEffectの終了時にAbortControllerで中断します。カタログの実行時検証は `categories` と `products` が配列であることに限られます。個々の商品の整合性は編集時に確認する必要があります。

## 配信と通信の制約

`public/` の内容はビルド時に `dist/` へコピーされます。`base: './'` と、`import.meta.env.BASE_URL`・`document.baseURI` に基づくURL解決により、GitHub Pagesのサブディレクトリー配信に対応します。

サービスから外部ネットワークにはアクセスしない方針です。カタログ・画像は同じ配信元から読み込み、外部画像、外部フォント、解析・決済APIなどを追加しません。現在の `assetUrl` は絶対URLも解決できるため、外部通信をコードで強制的に遮断する仕組みではありません。データ編集時にもこの制約を守ってください。

## 現在の実装範囲

カタログは一括取得し、商品一覧は絞り込み後の全商品を描画します。ページ分割や仮想スクロールはありません。注文履歴の永続化、端末間同期、カタログ管理画面、スキーマ検証、テスト用スクリプトも未実装です。
