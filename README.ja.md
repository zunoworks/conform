# Conform by Zunoworks

**Final Cut ProとAdobe Premiere Proのタイムラインを双方向に変換**するMacアプリです。Final Cut ProのFCPXMLをPremiere用XMLに、Premiereから書き出した交換用XMLをFCPXMLに変換します。対応するテロップは編集可能なまま引き継ぎ、読み込み後に確認する箇所を[タイムコード付きのAI修正指示書](https://conform.zunoworks.ai/samples/ai-editing-request.html)にまとめます。

[Mac版Conform 1.0.17をダウンロード](https://conform.zunoworks.ai/Conform-1.0.17-macOS.zip) · [更新内容](https://conform.zunoworks.ai/updates/#v1-0-17) · [公式サイト](https://conform.zunoworks.ai/) · [English](README.md)

変換後は、確認箇所を開くとタイムコードごとに指摘を確認できます。AI修正指示書もConformの中で開いてコピーできます。AIサービスへの自動送信はありません。

変換レポートはConformの表示言語に合わせて日本語または英語で保存されます。タイトルの本文やタイムコードは変わりません。

**公式サイト版は、同じMacで合計3回まで無料で書き出せます。** アプリ・CLI・AIプラグインで回数は共通です。診断と検証は何度でも無料です。変換や修正版の保存が成功するごとに1回使います。たとえば「変換 → テロップを直したコピーの保存 → 再変換」で合計3回です。旧版で1回使った方は、あと2回試せます。

残り回数はアプリの書き出し完了画面に表示されます。4回目以降は[ライセンスを購入](https://conform.zunoworks.ai/#pricing)するか、お持ちのライセンスを有効化してください。ここで紹介するCLIと無料体験は公式サイト版で利用できます。[Mac App Store版](https://apps.apple.com/jp/app/conform-timeline-transfer/id6805284102) · [日本語の移行手順](https://conform.zunoworks.ai/final-cut-pro-to-premiere-pro/)

## AIエージェントに編集を依頼する

Macでコマンドを実行できるAIエージェントなら、[SKILL.md](SKILL.md)の手順と同梱CLIを使えます。この方法はプラグインの追加が不要です。

[Claude用のConformプラグイン](plugins/conform/README.md)を使うと、診断・変換・元の本文によるテロップの検索・修正版の別名保存・変更箇所の照合を依頼できます。公式サイト版のCLIをMCP経由で呼び出します。Claude Codeでは、このリポジトリのフォルダで `claude --plugin-dir ./plugins/conform` を実行してください。通常のClaudeチャットではMac上のツールを実行できません。Codex用プラグインは別パッケージです。

[合成サンプル](examples/input.fcpxml)をAIがアクセスできるフォルダに置き、次のように依頼してみてください。この確認では無料回数は減りません。

> input.fcpxmlを診断して、Premiereで確認する箇所を要約して。本文が「Baseline」と完全に一致するテロップを探して、何件あるか教えて。編集や書き出しはしないで。

「Baseline」と一致するテロップは1件です。診断の指摘はタイムライン全体が対象なので、複数件あります。

本文を変更するときは、対応するFCPXMLか、Premiereで閉じたプロジェクト（`.prproj`）を使います。元の本文と対象を確認し、修正版を別名で保存します。ファイルの照合では、指定した変更が保存されたかを確認できます。見た目は両方の編集ソフトから映像を書き出し、同じフレームで比較してください。

変換はMac上で行います。ファイル名、テロップの本文、操作の指定内容、結果の要約はAIサービスに伝わることがあります。利用が認められた素材だけを使ってください。AIサービスの利用料は別途かかる場合があります。

## サンプルを無料で診断する

macOS 14以降を搭載したApple SiliconのMacで[公式のConform 1.0.17](https://conform.zunoworks.ai/Conform-1.0.17-macOS.zip)をダウンロードし、ZIPを展開します。置き場所に合わせて次のどちらかを設定してください。

- **通常のインストール**　「アプリケーション」に `Conform.app` を置き、`app="/Applications/Conform.app"` を実行します。
- **旧版と併用する場合**　たとえば `$HOME/Applications/Conform-1.0.17` フォルダを作り、展開した新版の `Conform.app` をその中に置いて、`app="$HOME/Applications/Conform-1.0.17/Conform.app"` を実行します。

このリポジトリのフォルダで、選んだアプリのCLIを使います。ヘルプに `diagnose`、`convert`、`--json` があることを確認してサンプルを診断してください。

```sh
cli="$app/Contents/MacOS/conform"
"$cli" --version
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

サンプルは4つのタイトルを含む合成タイムラインです。1.0.17（ビルド65）で診断すると、終了コードは `0`、状態は `review_required` になります。未対応の指摘が5件、その他の確認事項が16件です。ひとつのタイトルに複数の指摘が付く場合があります。診断だけで元のタイムラインが変更されることはありません。

## Premiereへ移す

サンプルを変換するには、診断に使ったCLIで新しいフォルダに書き出します。

```sh
out=$(mktemp -d ./conform-export.XXXXXX) && "$cli" convert ./examples/input.fcpxml -o "$out/sample.xml" --json
```

このコマンドで書き出しに成功すると1回使います。終了コードが `3` で `license_required` が返った場合は、自動で再試行せず、ライセンスを有効化してください。

終了コードが `0`、`schema_version` が整数の `1`、`command` が `convert`、`summary.observed` が `written_xml`、`status` が `ok` または `review_required` なら書き出しは完了です。`output_files` の `xmeml` がPremiere用XML、`ai_editing_request` が修正指示書の保存先です。XMLをPremiereに読み込み、指摘のある区間をFinal Cutの原本と見比べてください。タイトルの文字間隔は両アプリで異なる場合があります。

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

コマンドを起動したまま本文を書き替えて保存します。`refitted` が出てから同じプロジェクトを開き直すと、補正後の字間を確認できます。`already_fitted` は補正不要です。要確認のタイトルがある保存版はそのまま残ります。無料体験中は補正が適用されるたびに1回使います。補正直前の保存版は `backup` の場所に残ります。監視を止めるときはCtrl+Cを押します。

1.0.10では、ヒラギノ角ゴ W3のタイトルをPremiere Pro 26.2.2で「海辺の灯台」「海と月」と続けて編集し、各回で保存して開き直しました。720p・24 fpsの48フレーム目では、各文字の上下左右の端と隣り合う文字間の空白幅が、Final Cut Pro 13.0の同じフレームに対していずれも1 px以内でした。

## ライセンス

このリポジトリの文書、エージェント向け手順、JSONスキーマ、合成サンプルには[MITライセンス](LICENSE)が適用されます。Claudeの接続部分には[専用のMITライセンス](plugins/conform/LICENSE)が適用されます。Conformアプリと同梱CLIは別の利用条件で提供される商用ソフトウェアです。
