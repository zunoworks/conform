# Conform by Zunoworks

Mac上でFinal Cut ProのタイムラインをAdobe Premiere Proへ移すアプリです。Premiere用のXMLと、読み込み後に確認する場所をタイムコードで示した修正指示書を作成します。対応するタイトルはPremiere上で文字を編集できます。

[Mac版Conform 1.0.11をダウンロード](https://conform.zunoworks.ai/Conform-1.0.11-macOS.zip) · [更新内容](https://conform.zunoworks.ai/updates/#v1-0-11) · [English](README.md)

GUIで利用する場合は、[Mac App Store版](https://apps.apple.com/jp/app/conform-timeline-transfer/id6805284102)も選べます。Store版1.0.6はFinal Cut ProからPremiere Proへの変換に対応します。以下のCLIと無料試用は直販版用です。[日本語の移行手順](https://conform.zunoworks.ai/final-cut-pro-to-premiere-pro/)

## サンプルを無料で診断する

Apple SiliconのMacで[公式のConform 1.0.11](https://conform.zunoworks.ai/Conform-1.0.11-macOS.zip)をダウンロードし、ZIPを展開します。置き場所に合わせて次のどちらかを設定してください。

- **通常のインストール**　「アプリケーション」に `Conform.app` を置き、`app="/Applications/Conform.app"` を実行します。
- **旧版と併用する場合**　たとえば `$HOME/Applications/Conform-1.0.11` フォルダを作り、展開した新版の `Conform.app` をその中に置いて、`app="$HOME/Applications/Conform-1.0.11/Conform.app"` を実行します。

このリポジトリのフォルダで、選んだアプリのCLIを使います。ヘルプに `diagnose`、`convert`、`--json` があることを確認してサンプルを診断してください。

```sh
cli="$app/Contents/MacOS/conform"
"$cli" --help
"$cli" diagnose ./examples/input.fcpxml --json
diagnosis_exit=$?
```

診断の完了は、終了コードと標準出力のJSONで判断します。

| 確認項目 | 完了時の値 |
|---|---|
| 終了コード | `0` |
| `schema_version` | 整数の `1` |
| `command` | `diagnose` |
| `summary.observed` | `plan_only` |
| `status` | `ok`（指摘なし）または `review_required`（確認すべき指摘あり） |

標準出力が単一のJSONオブジェクトとして読めない場合や、表の条件が一つでも合わない場合は停止し、終了コードと、取得できれば `error.code` を報告します。どちらの完了状態でも、指摘内容を確認し、書き出しの許可があれば変換に進めます。

サンプルは4つのタイトルを含む合成タイムラインです。ビルド34で診断すると、終了コードは `0`、状態は `review_required` になります。未対応の指摘が5件、その他の確認事項が17件です。ひとつのタイトルに複数の指摘が付く場合があります。診断だけで元のタイムラインが変更されることはありません。

## Premiereへ移す

サンプルを変換するには、診断に使ったCLIで新しいフォルダに書き出します。

```sh
out=$(mktemp -d ./conform-export.XXXXXX) && "$cli" convert ./examples/input.fcpxml -o "$out/sample.xml" --json
```

初回の書き出しは無料です。終了コードが `0`、`schema_version` が整数の `1`、`command` が `convert`、`summary.observed` が `written_xml`、`status` が `ok` または `review_required` なら書き出しは完了です。`output_files` の `xmeml` がPremiere用XML、`ai_editing_request` が修正指示書の保存先です。XMLをPremiereに読み込み、指摘のある区間をFinal Cutの原本と見比べてください。タイトルの文字間隔は両アプリで異なる場合があります。

## 日本語テロップと左右の音を両アプリで確かめる

[6秒のサンプルと追試手順](examples/title-stereo/README.ja.md)では、日本語テロップと左右で異なる音をMac上で生成します。Final CutとPremiereの書き出しで、同じフレームの文字位置と、左右それぞれの波形を比べられます。この素材では配布版1.0.9で表示区間が一致し、2秒時点のPremiereの文字は原本より幅40 px、高さ16 px大きくなりました。手順には実測値と、文字の差し替え結果が保存・再読込後も残るかの確認方法があります。

- [合成サンプルと区間ごとの確認内容](examples/README.md)
- [CLIの終了コードとJSONの読み方](CLI-JSON.md)
- [機械処理用のJSONスキーマ](cli-json-v1.schema.json)
- [AIエージェント向けの手順](SKILL.md)

## Premiereで本文を変えた後も字間を合わせる

直接配布版CLIの `--help` に `watch-titles` がある場合は、Conformから読み込んだ対応する基本タイトルの字間を、Premiereの通常保存に合わせて再計算できます。元のFCPXMLと、編集するローカルのPremiereプロジェクトを指定して1回起動します。

```sh
"$cli" watch-titles "Original.fcpxml" --edited-titles "Edited.prproj" --json
```

コマンドを起動したまま本文を書き替えて保存します。`refitted` が出てから同じプロジェクトを開き直すと、補正後の字間を確認できます。`already_fitted` は補正不要です。要確認のタイトルがある保存版はそのまま残ります。実際の補正には通常の書き出しと同じ利用条件が適用され、補正直前の保存版は `backup` の場所に残ります。監視を止めるときはCtrl+Cを押します。

1.0.10では、ヒラギノ角ゴ W3のタイトルをPremiere Pro 26.2.2で「海辺の灯台」「海と月」と続けて編集し、各回で保存して開き直しました。720p・24 fpsの48フレーム目では、各文字の上下左右の端と隣り合う文字間の空白幅が、Final Cut Pro 13.0の同じフレームに対していずれも1 px以内でした。

## ライセンス

このリポジトリの文書、エージェント向け手順、JSONスキーマ、合成サンプルには[MITライセンス](LICENSE)が適用されます。Conformアプリと同梱CLIは別の利用条件で提供される商用ソフトウェアです。
