# DOPASTORE

架空の商品を眺めたり、お気に入りやカートに追加したりできる模擬ショッピングカタログです。カートはブラウザーに保存されます。購入確認から模擬購入を完了すると、完了画面が表示されてカートが空になります。決済や発送は発生しません。

```sh
npm ci
npm run dev
```

`npm run build` で静的ファイルを `dist/` に出力します。ビルド済みの画面は `npm run preview` で確認できます。

## カタログデータ

画面は起動時に `public/catalog.json` を読み込みます。本番ビルドでは `dist/catalog.json` にそのままコピーされるため、配信先で JSON と画像を差し替えられます。

- `categories` にカテゴリーの `id` と表示名 `label` を並べます。
- `products` の配列順が「おすすめ順」です。各商品には一意な `id`、`brand`、`name`、カテゴリーを参照する `categoryId`、円単位の整数 `price`、`description`、画像の `src` と `alt` を指定します。
- 商品画像の `tile` は任意です。写真をまとめた画像を使う場合にグリッド全体の `columns` と `rows`、左上を 0 とする位置 `column` と `row` を指定します。単独画像なら `tile` を省略します。
- `featured` は任意です。設定する場合は `productId` で商品を参照し、特集用の `image` と `alt` を指定します。
- 画像ファイルは `public/` 以下に置き、JSON に `images/...` のような相対パスを指定します。サービスから外部ネットワークへアクセスしない方針のため、外部の画像 URL は指定しません。

商品と価格はサンプルです。写真は ImageGen で作成しました。スタイルは `src/styles.css` で管理します。

## 開発ドキュメント

[docs/README.md](docs/README.md) に、アーキテクチャ、画面仕様、カタログの編集方法、ブラウザーへの保存、動作・見栄えの確認とデプロイの手順をまとめています。

## GitHub Pages

リポジトリの Settings → Pages で公開元に GitHub Actions を選択します。`main` への push または Actions タブからの手動実行で、依存関係のインストールとビルドを行い、`dist/` を公開します。公開 URL はワークフローの実行結果に表示されます。
