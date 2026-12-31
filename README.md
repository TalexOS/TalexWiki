# TalexWiki (TalexOS Wiki)

TalexWikiはTalexOSに関するものをWikiとしてまとめて誰もが編集できるものです！

## 編集方法

記事は `docs/` 内のMarkdownファイルです。記事を追加したら `pages.json` にタイトルとファイル名を登録してください。誤字脱字や追加する情報などは、GitHubで編集してPRを送ってください。

PRの審査には時間がかかる場合があります。

記事ページは `/guide` のようなURLで開き、画面遷移せずにMarkdownを読み込みます。ページ再読み込み時にも記事を開けるよう、ホスティング先で `404.html` をフォールバックとして配信してください。記事のライセンスはCC BY 4.0です。

## LICENSE
HTMLなどのソースコードはMIT、記事はCC BY 4.0です。
