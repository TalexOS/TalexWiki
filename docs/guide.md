# 使い方

## ローカルで起動する

リポジトリのルートで `python -m http.server 8000` を実行し、ブラウザで `http://localhost:8000` を開きます。

## 記事を追加する

`docs/` にMarkdownファイルを作り、`app.js` の `pages` 配列へ登録します。

### URLで開く

`http://localhost:8000/#guide.md` のように、ハッシュへファイル名を指定します。
