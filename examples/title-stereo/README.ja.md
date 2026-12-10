# 日本語テロップとステレオ音声を比較する

6秒のFCPXMLとステレオWAVをローカルで生成します。Python 3、Conform by Zunoworks、Final Cut Pro、Premiere Proを使用します。数値を測るには ffmpeg と ffprobe も必要です。両方のアプリでヒラギノ角ゴシック W3（Hiragino Sans W3）を使います。

## 素材を生成して変換する

[README](../../README.ja.md)の手順で直販版のCLIを `cli` に設定し、このリポジトリのルートで実行します。WAVの場所がFCPXMLに書き込まれるので、別の場所で試すときはその場所で生成し直してください。

```sh
work=$(mktemp -d)
python3 examples/title-stereo/make_fixture.py "$work/source"
"$cli" diagnose "$work/source/input.fcpxml" --json
```

1.0.9の配布版（ビルド34）では終了コード0、`plan_only`、`review_required` が返ります。タイトルのテンプレート・位置・サイズや音声ロールを確認するための指摘が含まれます。書き出しを行う場合は、新しい出力先を指定します。

```sh
"$cli" convert "$work/source/input.fcpxml" -o "$work/transfer.xml" --json
```

## 両方のアプリから書き出して比べる

1. Final Cutの新規ライブラリに `$work/source/input.fcpxml` を読み込みます。Premiereの新規プロジェクトでは「ファイル → 読み込み」で、変換結果のJSONの `output_files` にある `xmeml` を選びます。
2. 両方でタイムライン全体を1280×720、24 fps、Rec. 709、ProRes 422 HQのQuickTimeで書き出します。音声は48 kHz、24ビット、リニアPCM、ステレオにそろえ、音量と左右チャンネルを維持します。`$work` 内に、それぞれ `reference.mov` と `premiere.mov` として保存します。
3. 下のコマンドで、2秒時点（フレーム48）の白文字を囲む矩形の左端・上端・幅・高さ、文字が表示される区間、左右別の異なる音声サンプル数を測ります。各チャンネルで差が0ならPCM値が一致します。差分波形のRMSはdBFSで表し、差が0ならnullを返します。

```sh
python3 examples/title-stereo/compare.py "$work/reference.mov" "$work/premiere.mov"
```

| 原本の区間 | 確認する内容 |
|---|---|
| フレーム24～95（両端を含む） | 黒地に白い「月と海」。2秒時点で文字の位置と大きさを比較 |
| 0.5～2.5秒 | 左に440 Hz。右は無音 |
| 3～5秒 | 右に880 Hz。左は無音 |
| 最後の1秒 | 最終フレーム143の終わりまで左右とも無音 |

編集を確かめるには、Premiereのテキストパネルで「月と海」を「空と星」に変更します。別名保存して閉じ、開き直して新しく書き出し、その動画の2秒時点で変更後の文字を読んでください。元の書き出しも保管し、手直しした項目と合わせて結果を記録します。

## 直販配布版1.0.9で測った結果

2026年12月10日、Conform 1.0.9（ビルド34）、Final Cut Pro Creator Studio 13.0、Premiere Pro 26.2.2で測定しました。Premiereは標準の「ファイル → 読み込み」を使い、上記の設定で書き出しました。両方とも全144フレーム・左右それぞれ288,000サンプルで、テロップの表示区間はフレーム24～95で一致しました。

| フレーム48の白文字の範囲（画面左上を原点とするpx） | 左端 | 上端 | 幅 | 高さ |
|---|---:|---:|---:|---:|
| Final Cut原本 | 502 | 272 | 104 | 33 |
| ConformのXMLをPremiereで読み込んだ結果 | 482 | 257 | 144 | 49 |

Premiereでは幅が40 px、高さが16 px大きく、左端は20 px左、上端は15 px上にありました。追試では `frame_48_white_bounds_xywh` の4項目を比較してください。`visible_frames_match_24_through_95` が示すのは文字の表示区間です。

音の出始めと終わりのサンプル位置は左右とも一致しました。24ビットで音量値を比べると、異なるサンプル数は左47,752・右47,831、差分波形のRMSは左−146.278 dBFS・右−146.271 dBFSでした。値は、この6秒の素材を記載のバージョンと読み込み方法で試した結果です。
