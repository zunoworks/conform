# Conform

Mac上でFinal Cut ProのタイムラインをAdobe Premiere Proへ移すアプリです。Premiere用のXMLと、読み込み後に確認する場所をタイムコードで示した修正指示書を作成します。対応するタイトルはPremiere上で文字を編集できます。

[Mac版をダウンロード](https://conform.zunoworks.ai/) · [更新内容](https://conform.zunoworks.ai/updates/#v1-0-7) · [English](README.md)

## サンプルを無料で診断する

Apple SiliconのMacに、公式サイトのConform 1.0.7をインストールします。「アプリケーション」に置いた場合は、このリポジトリのフォルダで次を実行できます。

```sh
cli="/Applications/Conform.app/Contents/MacOS/conform"
"$cli" diagnose ./examples/input.fcpxml --json
```

サンプルは4つのタイトルを含む合成タイムラインです。ビルド32で診断すると、終了コードは `0`、状態は `review_required` になります。未対応の指摘が6件、その他の確認事項が15件です。ひとつのタイトルに複数の指摘が付く場合があります。診断だけで元のタイムラインが変更されることはありません。

## Premiereへ移す

アプリでFCPXMLを開くか、CLIで新しい出力先を指定して変換します。初回の書き出しは無料です。変換後のJSONには、Premiere用XMLと修正指示書の保存先が `output_files` に入ります。XMLをPremiereに読み込み、指摘のある区間をFinal Cutの原本と見比べてください。タイトルの文字間隔は両アプリで異なる場合があります。

- [合成サンプルと区間ごとの確認内容](examples/README.md)
- [CLIの終了コードとJSONの読み方](CLI-JSON.md)
- [機械処理用のJSONスキーマ](cli-json-v1.schema.json)
- [AIエージェント向けの手順](SKILL.md)

## ライセンス

このリポジトリの文書、エージェント向け手順、JSONスキーマ、合成サンプルには[MITライセンス](LICENSE)が適用されます。Conformアプリと同梱CLIは別の利用条件で提供される商用ソフトウェアです。
