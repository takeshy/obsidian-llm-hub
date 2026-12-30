# LLM Hub for Obsidian

[![DeepWiki](https://img.shields.io/badge/DeepWiki-takeshy%2Fobsidian--llm--hub-blue.svg?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgMTloMTZhMiAyIDAgMCAwIDItMlY3YTIgMiAwIDAgMC0yLTJINWEyIDIgMCAwIDAtMiAydjEyYTIgMiAwIDAgMSAyLTJ6Ii8+PHBhdGggZD0iTTkgMTV2LTQiLz48cGF0aCBkPSJNMTIgMTV2LTIiLz48cGF0aCBkPSJNMTUgMTV2LTQiLz48L3N2Zz4=)](https://deepwiki.com/takeshy/obsidian-llm-hub)

**無料・オープンソース**の Obsidian 向け AI アシスタント。**チャット**、**ワークフロー自動化**、**セマンティック検索（RAG）**を搭載。複数の LLM プロバイダーに対応 — ニーズに合った AI を自由に選択できます。

> **任意の LLM プロバイダーを利用可能：** [Gemini](https://ai.google.dev)、[OpenAI](https://platform.openai.com)、[Anthropic](https://console.anthropic.com)、[OpenRouter](https://openrouter.ai)、[Grok](https://console.x.ai)、[OpenCode Zen / Go](https://opencode.ai)、ローカル LLM（[Ollama](https://ollama.com)、[LM Studio](https://lmstudio.ai)、[vLLM](https://docs.vllm.ai)、[OpenCode](https://opencode.ai)）、または CLI ツール（[Antigravity CLI](https://antigravity.google)、[Claude Code](https://github.com/anthropics/claude-code)、[Codex CLI](https://github.com/openai/codex)）。

## 主な機能

- **マルチプロバイダー LLM チャット** - Gemini、OpenAI、Anthropic、OpenRouter、Grok、OpenCode Zen/Go、ローカル LLM、CLI バックエンドに対応
- **ライブ音声会話** - Gemini／OpenAIと音声で会話。通常チャットと別のモデルを選び、Vaultの参照・書き込みやRAGを任意で利用可能
- **Vault 操作** - AI が Function Calling でノートの読み書き・検索・編集を実行（Gemini、OpenAI、Anthropic、OpenCode Zen/Go、および LM Studio / vLLM / AnythingLLM 経由でツール対応モデルを使うローカル LLM）
- **ワークフロービルダー** - ビジュアルノードエディタと 27 種類のノードでマルチステップタスクを自動化
- **Dashboard Hub 連携** - 別プラグインの [Dashboard Hub](https://github.com/takeshy/obsidian-dashboard-hub) に AI モデル、チャット、Base 生成、ワークフロー実行機能を提供
- **セマンティック検索（RAG）** - 専用検索タブ、PDF プレビュー、検索結果からチャットへの連携を備えたローカルベクトル検索
- **[オントロジー](#オントロジー)** - 単体ノートや OKF バンドルのルールをチャットで使い、保存したテストを端末内で実行
- **Discussion Hub 連携** - 別プラグインのマルチプロバイダー [Discussion Hub](https://github.com/takeshy/obsidian-discussion-hub) に API、CLI、ローカルモデルを提供
- **編集履歴** - AI による変更を差分表示で追跡・復元
- **Web 検索** - Tavily／Brave Searchで最新情報と出典リンクを取得
- **画像生成** - Gemini または DALL-E で画像を作成
- **LLM Connect Hub 連携** - Discord と [Kakeratta](https://kakeratta.net/lp/) に接続し、LLM Hub のモデルや RAG を利用可能
- **暗号化** - チャット履歴とワークフロー実行ログをパスワード保護

## 対応プロバイダー

| プロバイダー | チャット | Vault ツール | Web 検索 | 画像生成 | RAG |
|----------|------|-------------|------------|-----------|-----|
| **Gemini** (API) | ✅ Streaming | ✅ Function calling | ✅ Google Search / Tavily / Brave Search | ✅ Gemini 画像モデル | ✅ |
| **OpenAI** (API) | ✅ Streaming | ✅ Function calling | ✅ Native / Tavily / Brave Search | ✅ DALL-E | ✅ |
| **Anthropic** (API) | ✅ Streaming | ✅ Tool use | ✅ Native / Tavily / Brave Search | ❌ | ✅ |
| **OpenRouter** (API) | ✅ Streaming | ✅ Function calling | ✅ Tavily / Brave Search | ❌ | ✅ |
| **Grok** (API) | ✅ Streaming | ✅ Function calling | ✅ Native / Tavily / Brave Search | ❌ | ✅ |
| **OpenCode Zen / Go** (API) | ✅ Streaming | ✅ Function calling | ✅ Tavily / Brave Search | ❌ | ✅ |
| **ローカル LLM** (LM Studio, vLLM, AnythingLLM) | ✅ Streaming | ✅ Function calling（自動フォールバック） | ❌ | ❌ | ✅ |
| **ローカル LLM** (Ollama, OpenCode) | ✅ Streaming | ❌（マーカーモード） | ❌ | ❌ | ✅ |
| **CLI** (Antigravity, Claude, Codex) | ✅ Streaming | ❌ | ❌ | ❌ | ✅ |

Web検索は対応するGeminiテキストチャットとOpenAI・Anthropic・Grok公式APIの内蔵検索がデフォルトです。外部検索にはTavily／Brave Searchを選択でき、互換ゲートウェイでも使用できます。Chatの検索メニューで有効にするとRAG設定とも併用できます。

> [!TIP]
> **複数のプロバイダーを同時に設定可能。** チャット中にモデルを自由に切り替えられます — 各プロバイダーは独自の API キーと設定を持ちます。

> [!TIP]
> **CLI オプション**を使えば、アカウントだけでフラッグシップモデルが使えます（API キー不要）！
> - **Antigravity CLI**: [Antigravity CLI](https://antigravity.google) をインストールし、`agy` で認証
> - **Claude CLI**: [Claude Code](https://github.com/anthropics/claude-code) をインストール（`npm install -g @anthropic-ai/claude-code`）し、`claude` で認証
> - **Codex CLI**: [Codex CLI](https://github.com/openai/codex) をインストール（`npm install -g @openai/codex`）し、`codex` で認証

### Gemini 無料 API キーのヒント

- **レート制限**はモデルごとで毎日リセット。別モデルに切り替えて作業を継続。
- **Gemma 4** で RAG を有効にすると、Vault ツールは一時的にオフになります。Antigravity CLI、Claude CLI、ツール非対応のローカル LLM でも Vault ツールは使えません。

---

# AI チャット

AI チャット機能は、Obsidian Vault と統合された、選択した LLM プロバイダーとの対話型インターフェースを提供します。

![チャット画面](docs/images/chat.png)

**チャットを開く:**
- リボンの チャットアイコンをクリック
- コマンド: "LLM Hub: Open chat"
- トグル: "LLM Hub: Toggle chat / editor"

**チャット操作:**
- **Enter** - メッセージ送信
- **Shift+Enter** - 改行
- **停止ボタン** - 生成を停止
- **+ ボタン** - 新規チャット
- **履歴ボタン** - 過去のチャットを読み込み
- **拡大・縮小ボタン** - サイドバーを通常幅と拡張幅で切り替え
- **ノートとして保存ボタン** - コンパクトなMarkdownを出力し、同じチャットの再保存時は上書き
- **入力欄の ↑ / ↓** - チャットやObsidianの再起動をまたいで、送信済みプロンプトを最大100件遡ります。↑は先頭行、↓は末尾行にカーソルがある場合だけ履歴移動するため、複数行では通常どおりカーソルを移動できます。最新より先へ進むと未送信の下書きに戻ります。

## メッセージごとのツール選択

**設定 → RAG判定** で **判定モデル** を選び、**メッセージごとにツールとスキルを選ぶ** をオンにします（既定はオフ）。Web検索・Vaultツール・RAG検索には、毎ターン、チャットで指定した設定が適用されます。たとえばVaultを読み取り専用にすると、チャットモデルは必要に応じて `read_note` を使えます。Jev または Gemini は、手動で選んだスキル・MCPサーバー・OKFを毎ターン含め、メッセージに応じて未選択のスキル・登録済みMCPサーバー・OKFや、JavaScript実行・ワークフロー仕様取得をそのターンだけ追加します。未選択のOKFは索引だけを判定サービスに送ります。判定サービス設定済みなら、Vaultツールメニューの **自動ツール選択** でも切り替えられます。`/スキル名` で明示したスキルは、そのターンで必ず利用できます。 Vaultへの書き込みが有効なら、新しいチャットでも「日本語で結論から答えるスキルを作って」と頼むと、組み込みの `skill-creator` が判定候補に入ります。作成予定のファイルを確認して承認すると保存されます。作成したスキルを有効にすると、以後の回答に `SYSTEM.md` の設定が反映されます。

同じメニューで **ノートの作成・編集を自動承認** をオンにすると、チャットで書き込み確認を省略できます。初期の対象 **Any** は、Vault ツールで許可された場所すべてです。ファイルを選ぶとその1件、フォルダを選ぶとサブフォルダまでが対象になります。対象は入力欄に表示され、次のチャットにも引き継がれます。削除・移動・名前変更は個別に確認します。

AI の編集中も今のノートを表示したままにするには、Vault ツールメニューの **適用後にファイルを開く** をオフにします。編集確認ダイアログにも同じ設定が反映されます。初期値はオンです。

<img src="docs/images/vault.png" width="501" alt="4つのアクセスモード、自動ツール選択のチェック、読み上げ設定、再送する過去メッセージ数を表示したVaultメニュー">

判定サービスには、今回のメッセージ、直近最大2件の会話の抜粋、添付ファイルの名前と種類、候補の説明を送信します。ローカルモデルやCLIでのチャットでも判定にはクラウドAPIを使うため、追加料金がかかる場合があります。Claudeのターミナルに直接入力したメッセージは判定の対象外です。CLI固有のツールは各CLIが管理します。判定サービスが利用できない場合は、チャットで有効な候補を使って回答を続けます。

## 音声入力と読み上げ

**回答の読み上げ** — Vault ツールメニューの「回答を自動で読み上げる」をONにします。ON の間は入力欄の上にチップが出て、✕ でOFFにできます。各回答のバブルにもスピーカーボタンがあり、その回答だけを読み上げたり、途中で止めたりできます。読み上げ速度はチェックボックスのすぐ下でも、設定（設定 → チャット）でも変更できます（0.5倍〜5倍。実際にどこまで速くなるかは音声次第で、Windows の音声はおおむね4倍以上では変わりません）。読み上げがONの間は、Markdown や見出し・箇条書き・コード・URL を避けて短く話すよう、システムプロンプトでモデルに指示します。

**音声入力の自動送信** — 設定の「音声入力を自動送信」をONにすると、貼り付け・入力されたテキストが送信フレーズ（日本語の既定は「送信して」、言語ごとに変更可）で終わったときに送信します。OS の音声入力や Aqua Voice などで使えます。

**音声会話** — [speech-popup](https://github.com/takeshy/speech-popup) をインストールすると、送信ボタンの上にマイクボタンが出ます。押すと常にポップアップを開くだけなので、閉じてしまっても1回押せば戻ります。会話中は:

- 話してポップアップから送ると、そのまま質問として送信されます。speech-popup が貼り付けに `⟦voice-chat⟧` という印を付ける（`show --append`）ので、普通のクリップボード貼り付けは送信されず入力欄に入ります。回答の生成中に届いた場合も入力欄に入るので、文章が消えません。
- 回答は読み上げられ（会話の開始時に読み上げがONになります）、読み上げが終わってから約2.5秒後にポップアップが再表示されます。自分の読み上げをマイクが拾わないための間です。
- 読み上げチップの✕で読み上げだけを切っても会話は続きます（回答のたびにポップアップは開きます）。
- **終了**は、ほかに何も話さずに送信フレーズ（既定は「これで終わります」）を言うだけです。speech-popup はいつもどおり閉じ、チャットは空のターンを「話し終わり」と受け取るので、クリックは要りません。ポップアップで何も話さずに Enter、音声会話チップの✕、新規チャット・別のチャットを開く操作でも終了します。
- 終了してもポップアップは開いたままです。そのあとに貼り付けられた文章は、印だけを外して入力欄に入り、送信されません。長い文章を何回かに分けて口述し、最後に自分で送るときはこれを使います。
- Obsidian の PATH でアプリが見つからない場合は、設定 → チャット → 「speech-popupコマンド」にフルパスを入れてください。失敗時はコマンドとエラー内容が通知に出ます。
- Flatpak 版 Obsidian では、最初に一度 `flatpak override --user --talk-name=org.freedesktop.Flatpak md.obsidian.Obsidian` でホストへのポータルを許可し、上のコマンド欄にホスト側のフルパス（例: `/home/you/.local/bin/speech-popup`）を入れてください。コマンドは `flatpak-spawn --host` 経由で実行します。Snap 版には同等の仕組みが無いので、AppImage 版か Flatpak 版を使ってください。

[音声会話のデモを YouTube で見る](https://www.youtube.com/watch?v=w8uyateB-0s)

## ライブ音声会話

**Gemini** または **OpenAI** と音声で直接会話できます。ライブ画面でプロバイダー・モデル・声を選べるため、通常のチャットがOpenRouter・互換API・ローカルモデル・CLIでも利用できます。speech-popupのインストールは不要です。

![プロバイダー・モデル・声・Vault参照・RAG・文字起こしを表示したライブ会話画面](docs/images/live-conversation.png)

1. プロバイダー設定で **Gemini** または **OpenAI** のAPIキーを入力し、**「保存」**します。ライブ会話だけなら、検証・モデルの取得・テキストチャット用モデルの有効化は不要です。
2. **チャット上部のマイクボタン**を押し、ライブ用の **プロバイダー・モデル・声** を選びます。
3. Live 用に個別に設定する場合は **「チャットの設定を引き継ぐ」** をオフにします。チャットのモデルやスキル、ツールを使う場合はオンにします。
4. **「会話を開始」** を押すと設定画面が閉じ、チャットのサイドバーに文字起こしが順次表示されます。メッセージの下でミュート・解除、**「停止」**、**「会話を終了」** を操作できます。

OpenAI の既定は `gpt-realtime-2.1` です。料金を抑えるには `gpt-realtime-2.1-mini` を選びます。どちらも発話の文字起こしに `gpt-live-transcribe` を使います。同時に話したり聞いたりするには、時間課金の `gpt-live-1.2` を選びます。**「チャットの設定を引き継ぐ」** がオンなら、GPT-Live は選択中のチャットモデルに直接依頼します。オフで会話だけの場合は追加モデルを使いません。単独で Vault、RAG、Web 検索を有効にした場合は、処理の委任時に `gpt-6-luna` の料金もかかります。

<img src="docs/images/llm_live.png" width="600" alt="OpenAI の通話設定で「チャットの文脈を使う」だけをオンにし、設定の引き継ぎ、Vault の参照・書き込み、Web 検索、RAG をオフにした例">

**直近の会話だけを共有する場合**　上の OpenAI の例では、**「チャットの文脈を使う」** をオンにして、直前の話題を引き継いでいます。Vault の参照・書き込み、Web 検索、RAG はすべてオフです。この設定ではチャットのスキルや MCP サーバーは使えません。

**音声でスキルを実行する場合**　チャットでスキルを選び、通話設定で **「チャットの設定を引き継ぐ」** をオンにします。開始前にチャットモデル、Vault 権限、自動承認の対象、スキル、MCP サーバー、検索設定を確認します。たとえば週次レビュー用のスキルを選んで「週次レビューのワークフローを実行して」と話しかけます。Live が会話を担当し、チャットが通常のツールと承認手順で作業します。両モデルは直近の履歴を共有し、チャットは結果をテキストで音声サービスに返します。両モデルで料金が発生する場合があります。

**「ワークフローの進捗を表示」** は、Live の通話を新しく開くたびにオフになります。オンにすると、スキルが実行するワークフローの進捗画面が開きます。オフでも必要な入力や承認は求められ、実行履歴は保存されます。

**「チャットの設定を引き継ぐ」** がオフのときは、以下の項目を個別に設定できます。

| 設定 | 有効になる機能 |
|------|----------------|
| **チャットの文脈を使う** | 直近20メッセージを背景情報として渡します。上限は40,000文字、GPT-LiveではUTF-8で7,600バイトです。 |
| **Vault参照・検索** | **LLMのVault tool許可フォルダ**内のノートを参照・検索します。現在のMarkdownエディターは未保存の文章も参照できます。 |
| **Vault書き込み** | 許可フォルダ内でノートの作成・追記・本文編集ができます。初期値はオフです。自動承認と対象はここで変更でき、チャットにも反映されます。対象外ではチャットと同じ差分画面で適用・修正依頼・キャンセルを選べます。 |
| **Web検索** | Gemini・OpenAI のどちらでも、設定 → Web検索に登録したキーで Tavily または Brave Search を選べます。Gemini で Google 検索を選ぶと、文字起こしは通話中だけ表示されます。初期値はオフです。 |
| **RAG** | 選択したインデックスを既存のTop K・Jev設定で検索します。**Vault参照がOFFでも利用できます。** 無効にする場合は **「使用しない」**を選びます。Vaultツールの許可フォルダ設定はインデックス内の検索結果には適用されません。 |

**「停止」**でマイクと再生を解放し、**「通話設定」**でプロバイダー・モデル・声・デバイス・検索設定を変更して再開できます。**「会話を終了」**／**「チャットへ戻る」**で下書きを保ったまま通常の入力欄に戻り、そのままテキストで続きを話せます。文字起こしは同じチャットのメッセージを更新し、会話の合間と終了時に履歴へ保存します。保存は暗号化などの通常のチャット履歴設定に従い、自動保存が無効ならディスクへは自動保存しません。別のチャットを開始・読み込みする場合は、先に通話を終了してください。

通話中もノートの編集、サイドバーの非表示、検索・ワークフロータブへの切り替えができます。Obsidianのステータスバーから通話画面へ戻る・**「停止」**の操作ができます。LLM Hubビューを閉じると通話を終了します。

RAGの埋め込み認証はライブ用プロバイダーとは独立しています。たとえばOpenAIのライブ会話からGemini Embedding 2のインデックスを検索する場合は、RAG専用キーまたは登録済みGeminiキーを使います。Geminiプロバイダーがテキストチャット用に無効でも利用できます。RAG判定は選択した判定モデルを使います。Jevは専用APIキーまたは設定済みOpenRouterキー、Geminiは登録済みのプロバイダーキーで `gemini-decision-2` を使い、チャット用モデルの選択状態には依存しません。ライブ画面にはRAGの未実行・結果件数・実際のツールエラーを表示します。

ライブ画面で選んだプロバイダーの保存済みAPIキーで、Gemini／OpenAIの公式APIへ接続します。API利用料がかかり、応答音声はAIが生成します。接続の準備にはHTTPプロキシ設定を使用しますが、リアルタイム音声はプロバイダーへ直接接続するため、プロキシが必須のネットワークでは利用できない場合があります。チャット連携がオフの場合、ライブ会話では削除・スキル・スクリプト・MCPは利用できません。音声録音は保存せず、停止・切断・画面を閉じる操作でマイクと再生リソースを解放します。

## Web 検索

**設定 → Web検索** で **内蔵検索（デフォルト）／Tavily／Brave Search** を選択します。既存のTavily／Braveの選択は維持し、旧設定が未設定の場合は内蔵検索を使います。切り替えてもAPIキーは保持され、認証情報の保存設定に従います。GeminiのテキストチャットではHydrogen・Neon・Argon・Carbonおよび対応する旧モデルでGoogle検索を使えます。初めてGoogle検索を使うターンで、その会話を手動保存に切り替えるか確認します。検索候補は回答と一緒に表示されます。Geminiのワークフロー・Dashboard・Connect Hub・画像生成では外部検索を使います。Chat・Workflowのcommandノード（`ragSetting: __websearch__`）・Dashboard・Connect Hubで同じ設定を使用します。外部検索は `web_search` のfunction callingで実行し、内蔵検索への自動切り替えはしません。Geminiの画像生成で外部検索を使う場合はテキストモデルで参考情報を取得してから生成します（検索は最大3回）。追加のテキストモデル利用分もトークン使用量に含めます。Tavilyはbasic検索で、両サービスとも1回につき最大5件を取得します。

API仕様：[Tavily](https://docs.tavily.com/documentation/api-reference/endpoint/search)、[Brave Search](https://api-dashboard.search.brave.com/app/documentation/web-search)。

送信前に検索メニューで **Web search** を有効にしてください。RAG設定とも併用できます。対応モデルでWeb検索を有効にすると、メッセージごとのツール選択がオンでも、毎ターン検索を利用できます。実際に検索したときの出典リンクはチャット履歴に保持します。外部検索料金はTavily／Brave Search側で発生し、AIトークンの料金見積もりとは別です。

## スラッシュコマンド

`/` で呼び出せる再利用可能なプロンプトテンプレート：

- `{selection}`（選択テキスト）と `{content}`（アクティブノート）を含むテンプレート定義
- コマンドごとにモデルと検索設定を指定可能
- `/` を入力すると利用可能なコマンドを表示

**デフォルト:** `/infographic` - コンテンツを HTML インフォグラフィックに変換

![インフォグラフィック例](docs/images/chat_infographic.png)

## @ メンション

`@` を入力してファイルや変数を参照：

- `{selection}` - 選択テキスト
- `{content}` - アクティブノートの内容
- Vault ノートと PDF - 候補から選んで `[[Vault 内の相対パス]]` として挿入

ノートの本文を選択して空のチャット入力欄に移ると、`{selection}` が自動で入ります。続けて依頼を書くか、選択範囲を送らない場合は `{selection}` を削除してください。色の付いた `{selection}` にポインターを置くと、選択本文の先頭48文字までを確認できます。

> [!NOTE]
> **`{selection}` と `{content}` の動作について：** Markdown View から Chat View にフォーカスが移動すると、通常は選択が解除されます。これを防ぐため、ビュー切替時に選択内容を変数に保持し、Markdown View 上の選択箇所を背景色でハイライト表示します。`{selection}` は選択テキストがある場合のみ @ の候補に表示されます。
>
> `{selection}` と `{content}` はどちらも入力エリアでは**意図的に展開されません**。チャット入力欄は狭いため、長いテキストを展開すると入力が困難になるためです。実際にメッセージを送信する際に展開され、送信済みメッセージを確認すると展開後の内容が表示されます。

> [!NOTE]
> `@` でファイルを選ぶと、入力欄にウィキリンクが挿入されます。送信後のチャットでも、空白入りパスや複数ファイルを含む参照は原文のまま表示します。モデルへのリクエストだけに各参照の種別とバイト数を付け、本文や読み取り指示は表示するメッセージへ追加しません。`[[Note]]`、`[[folder/Note.md]]`、`@folder/Note.md`（Vault 内の完全な相対パス）の手入力にも対応します。送信時に参照を完全なパスへ解決し、本文を読まずに Vault のメタデータからファイル種別とバイト数も渡します。Vault ツールが有効なら、モデルに `read_note` で本文を読むよう指示するため、ツール呼び出し対応モデルが必要です。全文を自動展開しないのは、大きなファイルによる著しいトークン消費を防ぎ、長い本文でチャット履歴が埋まって読みにくくなることを避けるためです。テキストは行範囲（`startLine` / `endLine`）、PDF はページ範囲（`startPage` / `endPage`）を指定して部分的に読めます。Vault ツールが無効な場合や、CLI モードで Vault ツールが制限される場合は、代わりに本文を直接含めます。Vault ツールの許可フォルダ外への明示的な参照も本文を含めます。参照は添付チップとしては表示されません。Vault ツールの設定にかかわらず本文を直接渡したい場合は、添付ボタンを使ってください。

`read_note` はテキストの行範囲を `startLine` / `endLine` で指定できます。行番号は 1 始まりで両端を含みます。例：`{"fileName":"Notes/Large Note.md","startLine":100,"endLine":150}`。結果には取得範囲と総行数を含むため、必要に応じて続きを取得できます。`startLine` の省略時は先頭、`endLine` の省略時は末尾まで読み、両方省略すると設定したノート文字数上限の範囲で全文を返します。PDF は `startPage` / `endPage` を使い、行範囲とページ範囲は混在できません。

## ファイル添付

ファイルを直接添付：画像（PNG, JPEG, GIF, WebP）、PDF、テキストファイル

ファイルを添付するか画像を貼り付けると、カーソル位置に `[Image 1]`、`[PDF 1]`、`[File 1]` などの参照が入ります。例えば `[Image 1] と [Image 2] の違いを教えて` と書けます。添付チップを押すと同じ参照を再挿入できます。チップの × でファイルを外すと、その参照もすべて消えます。

Gemini は会話 ID を使って、以前に添付した PDF や画像についての質問を続けられます。プラグインが履歴を再送するときは、指定した件数に含まれるメッセージの添付も送ります。Ollama では、画像はそのまま送信し、PDF は抽出できた本文を送ります。

## Function Calling（Vault 操作）

AI が Vault を直接操作するツール：

| ツール                 | 説明                                         |
| ---------------------- | -------------------------------------------- |
| `read_note`            | ノート内容を読み取り                         |
| `create_note`          | 新規ノート作成                               |
| `propose_edit`         | 確認ダイアログ付き編集                       |
| `propose_delete`       | 確認ダイアログ付き削除                       |
| `bulk_propose_edit`    | 複数ファイルの一括編集（選択ダイアログ付き） |
| `bulk_propose_delete`  | 複数ファイルの一括削除（選択ダイアログ付き） |
| `search_notes`         | 名前またはコンテンツで Vault を検索          |
| `list_notes`           | フォルダ内ノート一覧                         |
| `rename_note`          | リネーム/移動                                |
| `create_folder`        | 新規フォルダ作成                             |
| `list_folders`         | Vault 内フォルダ一覧                         |
| `get_active_note_info` | アクティブノートの情報取得                   |
| `bulk_propose_rename`  | 選択ダイアログ付き一括リネーム               |

### Vault ツールモード

AI が Chat でノートを扱う際は Vault ツールを経由します。添付ボタンの下にあるデータベースアイコン（📦）から、AI が使用できる Vault ツールを制御できます：

| モード              | 説明                   | 使用可能なツール                  |
| ------------------- | ---------------------- | --------------------------------- |
| **Vault: 全て**     | Vault への完全アクセス | すべてのツール                    |
| **Vault: 検索なし** | 検索ツールを除外       | `search_notes`、`list_notes` 以外 |
| **Vault: 読み取り専用** | ファイルを変更せず検索・読み取り | `read_note`、`read_timeline`、`search_notes`、`list_notes`、`list_folders`、`get_active_note_info` |
| **Vault: オフ**     | Vault アクセスなし     | なし                              |

チャットの Vault メニューで最後に選んだモードは、新規チャット、モデルの切り替え、チャットの開き直し、Obsidian の再起動後も維持されます。初期値は **全て** です。モデルの制約による一時的なオフや、スラッシュコマンドで指定したモードは保存されません。

データベースアイコンのメニューにある **再送する過去メッセージ数 (0〜99)** は、手元の履歴を送るときに含める過去のメッセージ数です。**0** のときは前回の会話 ID を送らず、今回のメッセージとその添付だけを Gemini に渡します。**1〜99** のときは、直近のアシスタント応答に会話 ID があれば、会話が指定件数を超えていてもその ID で続きを送ります。メッセージごとにツール・スキルを自動選択した場合や、Google 検索の利用を許可してチャットの自動保存が無効になった場合も、会話 ID を引き継ぎます。設定はワークスペースに保存されます。

**各モードの使い分け：**

- **Vault: 全て** - 通常使用のデフォルトモード。AI は Vault の読み書き・検索が可能です。
- **Vault: 検索なし** - 対象ファイルが事前にわかっている場合に使用。Vault 検索を省略することでトークンを節約し、レスポンスも速くなります。
- **Vault: 読み取り専用** - ノートの検索・読み取りだけを許可し、作成・編集・削除・名前変更を禁止します。外部MCPやスキルツールは、それぞれの権限設定に従います。
- **Vault: オフ** - Vault へのアクセスが不要な場合に使用。

**モデルごとの Vault モード**

| 条件 | 使用するモード |
| --- | --- |
| Antigravity CLI、Claude CLI、ツール非対応のローカル LLM、画像生成モデル | オフ |
| Gemma 4 で RAG が有効 | オフ。RAG を解除すると保存したモードに戻ります |
| その他のテキストモデル（Codex CLI を含む） | 最後に選んだモード |

ローカルモデルがツール呼び出しを拒否すると、LLM Hub はそのモデルでのツール利用を停止します。モデルやサーバーの変更後に再試行するには、**設定 → ローカル LLM → ツールを再有効化** を選択してください。

**LLM の Vault ツール許可フォルダ:**

**設定 → Workspace → LLM の Vault tool 許可フォルダ** で、LLM が起動する Vault ツールがアクセスできる Vault フォルダを制限できます。この設定は API プロバイダーとツール対応ローカル LLM、および LLM から起動された skill workflow に適用されます。空のままにすると Vault 全体を許可します。CLI モデルはこれらの Vault ツールを使わないため、この設定の制限対象ではありません。

## 安全な編集

AI が `propose_edit` を使用時：

1. 確認ダイアログで変更内容をプレビュー
2. **適用** をクリックでファイルに書き込み
3. **破棄** をクリックでファイルを変更せずキャンセル

> 確認するまでファイルは変更されません。

## 編集履歴

ノートへの変更を追跡・復元：

- **自動追跡** - すべての AI 編集（チャット、ワークフロー）と手動変更を記録
- **ファイルメニューからアクセス** - Markdown ファイルを右クリック：
  - **スナップショット** - 現在の状態をスナップショットとして保存
  - **履歴** - 編集履歴モーダルを開く


- **コマンドパレット** - "Show edit history" コマンドからもアクセス可能
- **差分表示** - 追加・削除を色分けして変更箇所を正確に表示
- **復元** - ワンクリックで以前のバージョンに戻す
- **コピー** - 履歴バージョンを新しいファイルとして保存（デフォルト名: `{filename}_{datetime}.md`）
- **リサイズ可能なモーダル** - ドラッグで移動、角からリサイズ

**差分の表示形式：**

- `+` 行は古いバージョンに存在していた内容
- `-` 行は新しいバージョンで追加された内容

**仕組み：**

編集履歴はスナップショットベースのアプローチを使用：

1. **スナップショット作成** - ファイルが初めて開かれるか AI によって変更されると、その内容のスナップショットが保存される
2. **差分記録** - ファイルが変更されると、新しい内容とスナップショットの差分が履歴エントリとして記録される
3. **スナップショット更新** - 各変更後、スナップショットは新しい内容に更新される
4. **復元** - 以前のバージョンに復元するには、スナップショットから差分を逆順に適用

**履歴が記録されるタイミング：**

- AI チャット編集（`propose_edit` ツール）
- ワークフローのノート変更（`note` ノード）
- コマンドによる手動保存
- ファイルを開いた時にスナップショットと異なる場合の自動検出

**保存場所：** 編集履歴はメモリ上に保存され、Obsidian の再起動時にクリアされます。永続的なバージョン管理は Obsidian 組み込みのファイル復元機能でカバーされます。


![編集履歴モーダル](docs/images/edit_history.png)

## MCPサーバー

MCP（Model Context Protocol）サーバーは、Vault操作以外のAI機能を拡張する追加ツールを提供します。

**2つのトランスポートモードに対応：**

**HTTP（Streamable HTTP）：**

1. プラグイン設定 → **MCPサーバー**セクションを開く
2. **サーバーを追加** → **HTTP** を選択
3. サーバー名とURLを入力
4. 認証用のオプションヘッダー（JSON形式）を設定
5. **接続テスト**をクリックして接続を確認し、利用可能なツールを取得
6. サーバー設定を保存

**Stdio（ローカルプロセス）：**

1. プラグイン設定 → **MCPサーバー**セクションを開く
2. **サーバーを追加** → **Stdio** を選択
3. サーバー名とコマンドを入力（例：`npx -y @modelcontextprotocol/server-filesystem /path/to/dir`）
4. オプションの環境変数（JSON形式）を設定
5. **接続テスト**をクリックして接続を確認し、利用可能なツールを取得
6. サーバー設定を保存

**コマンド**欄には引数を含むコマンド行を貼り付けられます。その引数は**引数**欄の内容より前に追加されます。空白を含むパスや引数は `"C:\Program Files\nodejs\node.exe" "C:\my app\server.js"` のように引用符で囲みます。Windowsパスのバックスラッシュは保持されます。**接続テスト**中は編集・保存を無効にし、失敗時は起動・接続エラーを表示したまま画面を開いておきます。タイムアウト時は直近の標準エラー出力も表示し、接続に失敗した子プロセスは終了します。

> **注意：** Stdio トランスポートはローカルプロセスを起動するため、デスクトップ版のみ対応です。保存前に接続テストが必須です。

![MCPサーバー設定](docs/images/setting_mcp.png)

**MCPツールの使用方法：**

- **チャットで：** きらめきアイコンの行の **＋** から、スキルとMCPサーバーを選べます。**すべて・スキル・MCP** で表示を絞り込んでも、有効にした項目は保持されます。MCPツールから届いた画像はチャットにすぐ表示され、保存したチャットを開き直しても確認できます。画像対応モデルでは、チャットで呼び出したMCPツールが返す画像を、そのままの質問で解析できます。
- **ワークフローで：** HTTPの `mcp` ノードに `saveImageTo: photo`、次の `command` ノードに `attachments: photo` を指定すると、返された画像を画像対応モデルに渡せます。テキストは `saveTo` で受け取れます。 PDFや音声などをVaultに保存するには、`mcp` ノードに `saveFileTo: files`、次の `file-save` ノードに `source: files` と `path: Exports/` を指定します。リソースリンクは同じMCPサーバーから取得します。AIモデルの呼び出しはありません。

<img src="docs/images/mcp_skills.png" width="491" alt="検索欄と「すべて・スキル・MCP」の絞り込みがあるスキル・MCP選択画面">

**ツール実行の承認：** 初期状態では、実行前にサーバー名・ツール名・実行引数を表示し、「今回だけ許可」「このツールを常に許可」「拒否」を選択します。画面を閉じた場合も拒否として扱います。サーバー設定の「常に承認」をONにすると、そのサーバーの確認をすべて省略します。許可リストからツールを削除して保存すると、再び確認が必要になります。設定に未登録のサーバーは、今回だけの許可に対応します。

ワークフローの `mcp`・`command` ノードは、`confirm: "false"` で自動実行を含むそのノードのMCP承認を省略できます。ノード編集画面では「MCPツール実行の確認」で設定します。その後MCP Apps上で行う対話的な呼び出しには、サーバーの承認設定が適用されます。`command` の `vaultTools: "readOnly"` は組み込みVaultツールを検索・読み取りに制限する設定で、外部MCPの権限とは別です。

**ツールヒント：** 接続テスト成功後、利用可能なツール名が保存され、設定画面とチャットUIの両方に表示されます。

### MCP Apps（インタラクティブUI）

一部のMCPツールは、ツール結果を視覚的に操作できるインタラクティブUIを返します。この機能は[MCP Apps仕様](https://github.com/anthropics/anthropic-cookbook/tree/main/misc/mcp_apps)に基づいています。


**仕組み：**

- MCPツールがレスポンスメタデータで`ui://`リソースURIを返すと、プラグインはHTMLコンテンツを取得してレンダリングします
- UIはセキュリティのためサンドボックス化されたiframe内で表示されます（`sandbox="allow-scripts allow-forms"`）
- インタラクティブアプリはJSON-RPCブリッジを通じて追加のMCPツールを呼び出したり、コンテキストを更新できます

**チャットでの表示：**
- MCP Appsはアシスタントメッセージ内にインラインで表示され、展開/折りたたみボタンがあります
- ⊕をクリックでフルスクリーン展開、⊖で折りたたみ

**ワークフローでの表示：**
- MCP Appsはワークフロー実行中にモーダルダイアログで表示されます
- ワークフローはユーザー操作を待機し、モーダルが閉じられると続行します

> **セキュリティ：** すべてのMCP Appコンテンツは制限された権限でサンドボックス化されたiframe内で実行されます。iframeは親ページのDOM、Cookie、ローカルストレージにアクセスできません。`allow-scripts`と`allow-forms`のみが有効です。

## エージェントスキル

カスタム指示、参考資料、実行可能なワークフローでAIの機能を拡張します。スキルは[OpenAI Codex](https://github.com/openai/codex)の`.codex/skills/`など、業界標準のエージェントスキルパターンに従います。

- **カスタム指示** - `SKILL.md`ファイルでドメイン固有の動作を定義
- **参考資料** - `references/`にスタイルガイド、テンプレート、チェックリストを含める
- **ワークフロー統合** - スキルがワークフローをFunction Callingツールとして公開可能
- **スラッシュコマンド** - `/folder-name` と入力してスキルを即座に実行・送信
- **CLIモード対応** - Antigravity CLI、Claude CLI、Codex CLI バックエンドでもスキルが動作
- **選択的有効化** - 会話ごとにアクティブなスキルを選択

スキルの作成もワークフローと同じ方法で — **+ New (AI)** を選択し、**「エージェントスキルとして作成」** にチェックを入れて説明を記述するだけ。AI が `SKILL.md` の指示とワークフローの両方を生成します。

> **セットアップ手順と例については、[Agent Skills](docs/okf/llm-hub-help/features/agent-skills.md)を参照してください**

## オントロジー

オントロジーは、判定したい概念とその条件、概念同士の関係を定義します。[会員割引のサンプル](docs/examples/member-discount-ja.md)では、商品合計が3,000円以上で、購入者の会員資格が有効かつ累計購入回数が5回以上の場合に割引が適用されます。

**AI を使わずに試す**

1. リンク先から Markdown の原文をダウンロードします。冒頭の `type: Ontology` を残して、**設定 → 知識フォルダ** で指定したフォルダ（既定は `Knowledge/`）に保存します。OKF と共通で、サブフォルダも対象になります。OKF をオフにしていても判定ノートは選べます。
2. チャットの「知識」の横にある **＋** から「オントロジー」を開き、「サンプル 04 会員割引」を選びます。複数のノートを同時に選べます。
3. 入力欄の下に表示されたノート名を押すと、関係図が開きます。図はノートの JSON-LD（`jsonld` ブロック）に記述した OWL のルールから生成されます。「コメントを編集」で全体と各概念に補足（`rdfs:comment`）を付けられます。補足は判定に影響しません。

<img src="docs/images/ontology-graph-ja.png" alt="優待会員の条件と、購入者が優待会員であることを求める注文側の条件を示した関係図" width="544">

ノートの各 `json` ブロックからテストデータ（`individuals`）と期待結果（`expected`）を読み込み、端末内で自動判定します。サンプルでは 5 件すべてが一致します。ブロックごとに独立したケースとして扱うため、同じ ID を再利用できます。

<img src="docs/images/ontology-tests-ja.png" alt="期待結果と実際の結果を並べた表。該当、非該当、情報不足の全5件が一致" width="544">

判定表で `ren` の「優待会員」を押すと、判定に必要な累計購入回数が未入力と分かります。質問に `5` を入力して **試算** を押すと、テストデータを変えずに判定を試せます。

<img src="docs/images/ontology-reason-ja.png" alt="ren の累計購入回数が不明なため、優待会員かどうかを判定できない理由と出典" width="544">

**図解** で商品合計の `≥ 3000` を押し、`2999` に変更して **適用** を押します。期待結果は固定され、`orderB` だけが「該当」に変わって ✗ が付きます。

**テストデータ** ではケースを **複製** して、カードから入力値と期待結果を編集できます。**JSON** で直接編集することもできます。**＋ 境界値テストを追加** で作った期待結果は、保存前に仕様と照合してください。図やカードの変更は **差分を確認** → **上書き保存** でノートに反映します。試すだけなら保存せずに閉じます。

**チャットで使う・作る**

ツール呼び出しに対応したチャットモデルを使います。サンプルを選んだまま「会員資格が有効で購入回数が5回の Aki さんが4,500円分を注文しました。会員割引の対象ですか？」と質問できます。

- **単体ノート** — 「知識」横の **＋** →「オントロジーを作成」→「AI で下書き」で `ontology` スキルが有効になります。ルールを入力して送信し、検証結果の「確認して保存」から「保存してチャットで使用」を選びます。
- **OKF バンドル** — 「知識」横の **＋** →「OKF」で対象のバンドルを選び、`okf-ontology` スキルを有効にします。バンドルの資料から出典付きで定義を作るよう依頼し、検証済みのノートをバンドルの `index.md` と同じフォルダに `ontology.md` として保存します。
- **既存のルールを更新** — 「知識」で対象を選んで変更を依頼します。検証カードの「確認して保存」から「保存先」でファイルを選び、「差分を確認」でルールとテストを見比べてから「上書き保存」を押します。
- **全体図** — 「オントロジーの全体図を表示」で概念同士のつながりを確認できます。「Canvas に出力」で元ファイルと同じフォルダに新しい `.canvas` を保存します。判定を選んで色分けすると、個体と値も出力されます。
- **右クリック** — 左側のファイル一覧でノートを右クリックすると、チャットで使用・検証・テスト・全体図の表示・生成を選べます。「このノートからオントロジーを生成」は入力欄に本文を入れます。内容を確認してから送信してください。本文の編集画面では、`type: Ontology` または有効なオントロジー定義のコードブロックがあるノートだけに表示されます。

どちらのスキルも、境界値のテストと期待結果を含めるよう AI に指示します。テストは任意なので、保存前に定義とテストの両方があるか確認してください。単体ノートを作るときは、次のように依頼できます。

> 商品合計が5,000円以上なら送料無料です。オントロジーを作成し、4,999円、5,000円、金額不明のテストを入れてください。期待結果は順に「非該当」「該当」「情報不足」です。

ルール図の見方・コメント編集・ローカルテスト・チャット連携の詳しい手順は、[オントロジーの使い方ガイド](https://takeshy.github.io/obsidian-llm-hub-common/#/ja/guides/ontology)も参照してください。

---

# Discord 連携

Obsidian Vault の LLM を Discord の chat bot として接続できます。ユーザーは Discord から AI とチャットしたり、モデルの切り替え、RAG 検索の利用、スラッシュコマンドの実行が可能です。

## セットアップ

### 1. Discord Bot の作成

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセス
2. **New Application** → 名前を入力 → **Create**
3. 左サイドバーの **Bot** を選択
4. **Reset Token** をクリック → bot token をコピー（後で使用します）
5. **Privileged Gateway Intents** で **Message Content Intent** を有効化（メッセージテキストの読み取りに必要）

### 2. Bot をサーバーに招待

1. 左サイドバーの **OAuth2** を選択
2. **OAuth2 URL Generator** で **bot** スコープを選択
3. **Bot Permissions** で以下を選択：
   - **Send Messages**
   - **Read Message History**
4. 生成された URL をコピーしてブラウザで開く
5. サーバーを選択して bot を認可

### 3. Obsidian で設定

1. **LLM Connect Hub** の設定 → **Discord** を開く
2. bot token を貼り付け、**トークンを確認**を押す
3. **有効**を ON にして**保存して再接続**を押す

## 設定オプション

| 設定 | 説明 | デフォルト |
|---------|-------------|---------|
| **Enabled** | Discord bot のオン/オフ切り替え | オフ |
| **Bot Token** | Developer Portal の Discord bot token | — |
| **Respond to DMs** | DM に応答するかどうか | オン |
| **Require @mention** | サーバーチャンネルで @メンション時のみ応答（DM は常に応答） | オン |
| **Allowed Channel IDs** | 制限するチャンネル ID（カンマ区切り、空 = 全チャンネル） | 空 |
| **Allowed User IDs** | 制限するユーザー ID（カンマ区切り、空 = 全ユーザー） | 空 |
| **Model Override** | Discord 用のモデルを指定（空 = 現在選択中のモデル） | 空 |
| **System Prompt Override** | Discord 会話用のカスタムシステムプロンプト | 空 |
| **Max Response Length** | メッセージあたりの最大文字数（1〜2000、Discord の制限） | 2000 |

> [!TIP]
> **チャンネル/ユーザー ID の確認方法：** Discord で**開発者モード**を有効にします（設定 → 詳細設定 → 開発者モード）。チャンネルまたはユーザーを右クリックして **ID をコピー** を選択してください。

## Bot コマンド

Discord で以下のコマンドを使って bot とやり取りできます：

| コマンド | 説明 |
|---------|-------------|
| `!model` | 利用可能なモデルを一覧表示 |
| `!model <name>` | このチャンネルのモデルを切り替え |
| `!rag` | 利用可能な RAG 設定を一覧表示 |
| `!rag <name>` | このチャンネルの RAG 設定を切り替え |
| `!rag off` | このチャンネルの RAG を無効化 |
| `!skill` | 利用可能なスラッシュコマンドを一覧表示 |
| `!skill <name>` | スラッシュコマンドを実行（追加メッセージが必要な場合あり） |
| `!discuss <theme>` | 設定済みの参加者でAI Discussionを開始（バックグラウンド実行） |
| `!reset` | このチャンネルの会話履歴をクリア |
| `!help` | ヘルプメッセージを表示 |

## 機能

- **マルチプロバイダー対応** — 設定済みのすべての LLM プロバイダーで動作（Gemini、OpenAI、Anthropic、OpenRouter、Grok、CLI、ローカル LLM）
- **チャンネルごとの状態管理** — 各 Discord チャンネルが独自の会話履歴、モデル選択、RAG 設定を保持
- **Vault ツール** — プラグイン設定に基づき、AI がノートの読み書き・検索を実行可能。Workspace の LLM Vault ツール許可フォルダ制限も適用されます
- **RAG 連携** — `!rag` コマンドでチャンネルごとにセマンティック検索を有効化可能
- **スラッシュコマンド** — `!skill` でプラグインのスラッシュコマンドを実行
- **長文メッセージの自動分割** — Discord の 2000 文字制限を超えるレスポンスは自然な区切りで自動分割
- **会話メモリ** — チャンネルごとの履歴（最大 20 メッセージ、30 分 TTL）
- **自動再接続** — 指数バックオフによる接続切断からの自動復旧

> [!NOTE]
> 会話履歴はメモリ上にのみ保持され、bot の切断や Obsidian の再起動時にクリアされます。

---

# ワークフロービルダー

Markdown ファイル内で自動化ワークフローを構築。**プログラミング知識は不要**です。やりたいことを自然言語で説明するだけで、AI がワークフローを作成します。

![ビジュアルワークフローエディタ](docs/images/visual_workflow.png)

## AI判定による分岐

判定方式は **Boolean／Noul（確率）／Score（採点）／Choice（選択）／複数質問** に対応します。Score・Noulは生の数値を保存し閾値で分岐、Choiceは選択肢ごとのノードへ分岐します。複数質問は1回のAPI呼び出しでまとめて判定し、JSONの結果を `{{result.urgency}}` などで後続の条件から参照できます。詳細と例は[ノードのヘルプ](docs/okf/llm-hub-help/features/workflow-nodes.md#decision-branching)を参照してください。

`decision` ノードの `prompt` に判定指示、`input` に対象データを指定すると、結果に応じて `trueNext`／`falseNext` に分岐します。`{{変数}}` を展開でき、Booleanの `saveTo` には `"true"`／`"false"` が保存されます。モデル未指定時は設定の判定モデルを使います。ノードのモデル欄から登録済みのJev・Geminiを指定することもできます。Geminiはチャット用モデルの選択に関係なく `gemini-decision-2` 固定です。APIエラー・不正な応答・キャンセル時は分岐せず停止します。判定はクラウドAPIを利用します。

```hub-workflow
name: Decision routing
nodes:
  - id: input
    type: variable
    name: text
  - id: judge
    type: decision
    prompt: "Does this message request urgent action?"
    input: "{{text}}"
    saveTo: isUrgent
    trueNext: urgent
    falseNext: normal
  - id: urgent
    type: dialog
    message: "Urgent request"
    next: end
  - id: normal
    type: dialog
    message: "Normal request"
    next: end
```

## AI によるワークフロー & スキル作成

**YAML 構文やノードタイプを学ぶ必要はありません。** やりたいことを自然言語で説明するだけ：

1. プラグインサイドバーの **Workflow** タブを開く
2. ドロップダウンから **+ New (AI)** を選択
3. やりたいことを記述：_「選択したノートを要約して summaries フォルダに保存するワークフローを作成して」_
4. ワークフローではなくエージェントスキルを作成したい場合は **「エージェントスキルとして作成」** にチェック
5. **Generate** をクリック - AI が完全なワークフローを作成

![AI でワークフロー作成](docs/images/create_workflow_with_ai.png)

**既存ワークフローの修正も同様に：**

1. 任意のワークフローを読み込み
2. **AI Modify** ボタンをクリック
3. 変更内容を記述：_「要約を日本語に翻訳するステップを追加して」_
4. 確認して適用


## 利用可能なノードタイプ

27 種類のノードタイプでワークフローを構築できます：

| カテゴリ       | ノード                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| 変数           | `variable`, `set`                                                      |
| 制御           | `if`, `decision`, `ontology`, `while`                                  |
| LLM            | `command`                                                              |
| データ         | `http`, `json`, `script`, `shell`                                      |
| ノート         | `note`, `note-read`, `note-search`, `note-list`, `folder-list`, `open` |
| ファイル       | `file-explorer`, `file-save`                                           |
| プロンプト     | `prompt-file`, `prompt-selection`, `dialog`                            |
| 合成           | `workflow`                                                             |
| 外部連携       | `mcp`, `obsidian-command`                                              |
| RAG            | `rag-sync`                                                             |
| ユーティリティ | `sleep`                                                                |

`ontology`（オントロジー判定）で保管庫のルールをローカル実行できます。成立・反証・不明で分岐したり、複数の候補から一意に成立した行動を選んだりできます。

> **詳細なノード仕様と実例は [Workflow Nodes](docs/okf/llm-hub-help/features/workflow-nodes.md) を参照してください**

## ホットキーモード

キーボードショートカットでワークフローを即座に実行：

1. ワークフローに `name:` フィールドを追加
2. ワークフローファイルを開いてドロップダウンから選択
3. Workflow パネルフッターのキーボードアイコン（⌨️）をクリック
4. 設定 → ホットキー → "Workflow: [ワークフロー名]" を検索
5. ホットキーを割り当て（例：`Ctrl+Shift+T`）

ホットキー実行時：

- `prompt-file` はアクティブファイルを自動使用（ダイアログなし）
- `prompt-selection` は現在の選択を使用、選択がなければファイル全体を使用

## イベントトリガー

Obsidian のイベントでワークフローを自動実行：

![イベントトリガー設定](docs/images/event_setting.png)

| イベント       | 説明                                      |
| -------------- | ----------------------------------------- |
| ファイル作成   | 新規ファイル作成時にトリガー              |
| ファイル変更   | ファイル保存時にトリガー（5秒デバウンス） |
| ファイル削除   | ファイル削除時にトリガー                  |
| ファイル名変更 | ファイル名変更時にトリガー                |
| ファイルを開く | ファイルを開いた時にトリガー              |

**イベントトリガーの設定：**

1. ワークフローに `name:` フィールドを追加
2. ワークフローファイルを開いてドロップダウンから選択
3. Workflow パネルフッターの zap アイコン（⚡）をクリック
4. トリガーするイベントを選択
5. 必要に応じてファイルパターンフィルターを追加

**ファイルパターン例：**

- `**/*.md` - 全フォルダのすべての Markdown ファイル
- `journal/*.md` - journal フォルダ内の Markdown ファイルのみ
- `*.md` - ルートフォルダ内の Markdown ファイルのみ
- `**/{daily,weekly}/*.md` - daily または weekly フォルダ内のファイル
- `projects/[a-z]*.md` - 小文字で始まるファイル

**イベント変数：** イベント実行時、以下の変数が自動設定されます：

| 変数                   | 説明                                                              |
| ---------------------- | ----------------------------------------------------------------- |
| `_eventType`        | イベント種別：`create`, `modify`, `delete`, `rename`, `file-open` |
| `_eventFilePath`    | 対象ファイルのパス                                                |
| `_eventFile`        | ファイル情報 JSON（path, basename, name, extension）              |
| `_eventFileContent` | ファイル内容（create/modify/file-open イベント時）                |
| `_eventOldPath`     | 変更前パス（rename イベント時のみ）                               |

> **Note:** `prompt-file` と `prompt-selection` ノードはイベント実行時に自動的にイベントファイルを使用します。`prompt-selection` はファイル全体を選択として扱います。

---

# LLM Connect Hub（Discord・Kakeratta）

Discord 連携は LLM Hub 本体から分離され、別プラグインの [LLM Connect Hub（Obsidian プラグイン）](https://community.obsidian.md/plugins/llm-connect-hub) が担当します。LLM Connect Hub は [Discord](https://discord.com/) と [Kakeratta](https://kakeratta.net/lp/) に接続でき、LLM Hub が公開するモデル・RAG・Skill・Vault ツールを利用して回答します。利用には両プラグインを有効にしてください。

旧 LLM Hub で Discord や Kakeratta を設定済みの場合、LLM Connect Hub の初回接続時に設定と認証情報をコピーしてから旧接続を停止します。新プラグインの設定画面で内容を確認できます。

Kakeratta では担当 ID ごとに回答モデル、参照する Vault フォルダー、RAG 設定、フォルダー Skill を選べます。Vault ツールの参照範囲は指定フォルダー内に制限され、空欄では無効です。担当別の Vault 調査は API モデルで利用できます。RAG は選択したインデックス全体を検索する独立した設定です。Skill のスクリプト・ワークフロー実行は Kakeratta では無効です。詳しい設定手順は [LLM Connect Hub の説明](https://github.com/takeshy/obsidian-llm-connect-hub/blob/main/README_ja.md)を参照してください。

---

# Dashboard Hub 連携

ダッシュボード機能は、別プラグインの [Dashboard Hub](https://github.com/takeshy/obsidian-dashboard-hub) が提供します。両方のプラグインを有効にすると、LLM Hub は Dashboard Hub に設定済みの AI モデル、チャット連携、Base 生成、テキスト書き換え、ワークフローの生成・実行機能を提供します。また、Dashboard Hub は `dashboard` Agent Skill を実行時に LLM Hub へ登録します。

ダッシュボードの機能、ウィジェット、保存形式、スキーマについては [Dashboard Hub のドキュメント](https://github.com/takeshy/obsidian-dashboard-hub/blob/main/docs/dashboard.md) を参照してください。

---

# Accounting 連携

LLM Hub で Gemini Decision 2、OpenRouter 経由の Jev、TypeSafe の Jev を設定すると、**設定 → Accounting → Decisions API** で判定モデルを選択できます。手入力・レシート・CSV の科目とタグの判定に利用します。API キーは LLM Hub で管理し、Accounting には渡しません。判定サービスの利用料金がかかる場合があります。Discussion Hub のインストールは不要です。

# Discussion Hub 連携

AI Discussion は、別プラグインの [Discussion Hub](https://github.com/takeshy/obsidian-discussion-hub) が提供します。両方のプラグインを有効にすると、LLM Hub は Discussion Hub に設定済みの API、CLI、ローカルテキストモデルを提供します。Gemini Helper や Local LLM Hub が提供するモデルも同じ討論に参加できます。

討論機能、設定、使い方については [Discussion Hub のドキュメント](https://github.com/takeshy/obsidian-discussion-hub) を参照してください。

---

# 共通

## 対応モデル

### Gemini

| モデル                   | 説明                                      |
| ------------------------ | ----------------------------------------- |
| Gemini 3.1 Pro Preview | 最新のフラッグシップモデル、1Mコンテキスト（推奨） |
| Gemini 3.1 Pro Preview (Custom Tools) | カスタムツールとbash向けに最適化されたエージェントワークフロー |
| Gemini 3.8 Flash | 最新の高速モデル、1Mコンテキスト（推奨） |
| Gemini 3.5 Flash Lite | 最新の高速・低コストモデル、1Mコンテキスト |
| Gemini 3 Pro (Image)     | Pro品質の画像生成、4K                          |
| Gemini 3.1 Flash (Image) | 高速・低コストの画像生成 |
| Gemma 4 | 無料、Function Calling と RAG は排他的 |

> **Thinking モード:** 対応するOpenAI / Gemini APIモデルでは、モデル選択欄の横で推論レベルを指定できます。`default`はプロバイダー既定、`none`は推論を無効化できるモデルで選択できます。完全に無効化できないGeminiモデルでは、対応する最低レベルを表示します。プロンプトのキーワードによる自動切り替えは行いません。

### OpenAI

| モデル | 説明 |
|-------|-------------|
| GPT-6 Astra | 複雑なエンドツーエンド作業向けの最高性能モデル |
| GPT-5.6 Sol | GPT-5.6 の最高品質モデル、Web 検索をライブ検証済み |
| GPT-5.6 Terra | 性能とコストのバランスを重視した GPT-5.6 モデル |
| GPT-5.6 Luna | 高速・低コストの GPT-5.6 モデル |
| GPT-5.4 | 以前のフラッグシップモデル |
| GPT-5.4-mini | コスト効率の高い中間モデル |
| GPT-5.4-nano | 軽量・高速モデル |
| O3 | 推論モデル |
| DALL-E 3 / DALL-E 2 | 画像生成 |

### Anthropic

| モデル | 説明 |
|-------|-------------|
| Claude Opus 5 | 複雑なエージェント型コーディングと業務用途、Adaptive Thinking対応 |
| Claude Opus 4.8 | 高度な推論とエージェント処理、Web 検索をライブ検証済み |
| Claude Sonnet 5 | バランスの取れたフロンティアモデル、Web 検索をライブ検証済み |
| Claude Fable 5 | 高性能モデル、Web 検索をライブ検証済み |
| Claude Opus 4.6 | 最高性能モデル、拡張思考 |
| Claude Sonnet 4.6 | パフォーマンスとコストのバランス |
| Claude Haiku 4.5 | 高速・軽量モデル、Web 検索をライブ検証済み |

### OpenRouter / Grok / カスタム

カスタムベース URL とモデルで任意の OpenAI 互換エンドポイントを設定可能。OpenRouter は様々なプロバイダーの数百のモデルにアクセスできます。

### OpenCode Zen / Go

OpenCode は同じアカウントから 2 種類のゲートウェイを提供しており、どちらもプロバイダードロップダウンから選択できます。

- **OpenCode Zen** (`https://opencode.ai/zen`) — 都度課金。Big Pickle、MiniMax M2.5 Free など複数の無料モデルを含み、Claude・GPT-5.x など幅広いモデルを提供。`/v1/models` と `/v1/chat/completions` の OpenAI 互換 API を公開しているため、Verify 時にモデルが自動で一覧取得されます。
- **OpenCode Go** (`https://opencode.ai/zen/go`) — 初月 $5、以降 $10/月のサブスクリプション。Grok、GLM、Kimi、DeepSeek、MiMo、MiniMax、Qwen などを厳選。Verify 時に最新の `/v1/models` を取得するため、モデルの追加・廃止が自動で反映されます。

### ローカル LLM

Ollama、LM Studio、vLLM、AnythingLLM、または OpenCode ローカルサーバー経由でローカル実行中のモデルに接続。稼働中のサーバーからモデルが自動検出されます。

## インストール

### コミュニティプラグイン（推奨）

1. Obsidian の **設定 → コミュニティプラグイン** を開く
2. **閲覧**を選び、**LLM Hub** を検索
3. **インストール**し、続けて**有効化**

### 手動インストール

1. リリースから `main.js`, `manifest.json`, `styles.css` をダウンロード
2. `.obsidian/plugins/` に `llm-hub` フォルダを作成
3. ファイルをコピーして Obsidian 設定で有効化

### ソースからビルド

```bash
git clone https://github.com/takeshy/obsidian-llm-hub
cd obsidian-llm-hub
npm install
npm run build
```

## 設定

### API プロバイダー

プラグイン設定で1つ以上の API プロバイダーを追加します。各プロバイダーは独自の API キーとモデル選択を持ちます。

**検証**でモデル一覧を再取得するか、**モデルを手動追加**で `:nitro` や `:floor` などの接尾辞を含む正確なモデルIDを入力できます。追加したモデルは自動で有効になり、再検証しても保持されます。チェックを外すと無効化でき、ゴミ箱アイコンで手動追加分を削除できます。変更を確定するには **保存**をクリックしてください。

組み込みのモデル候補は、モデル一覧の取得に成功してから表示します。取得前は接続の検証を案内します。プロバイダーの種類を変更すると、前の接続先のモデル選択をクリアし、再検証が必要になります。

| プロバイダー | API キーの取得 |
|----------|-------------|
| Gemini | [ai.google.dev](https://ai.google.dev) |
| OpenAI | [platform.openai.com](https://platform.openai.com) |
| Anthropic | [console.anthropic.com](https://console.anthropic.com) |
| OpenRouter | [openrouter.ai](https://openrouter.ai) |
| Grok | [console.x.ai](https://console.x.ai) |
| OpenCode Zen | [opencode.ai](https://opencode.ai) |
| OpenCode Go | [opencode.ai](https://opencode.ai) |

カスタム OpenAI 互換エンドポイントも追加できます。

![基本設定](docs/images/setting_basic.png)

### プロキシ

企業ゲートウェイ環境向けに、すべての API リクエストを HTTP CONNECT プロキシ経由でルーティングします。詳しくは[プロキシ設定](docs/okf/llm-hub-help/operations/proxy.md)を参照してください。

### ローカル LLM

ローカルで稼働中の LLM サーバーに接続：

1. ローカルサーバーを起動（Ollama、LM Studio、vLLM、AnythingLLM、OpenCode）
2. プラグイン設定でサーバー URL を入力
3. 「Verify」をクリックして利用可能なモデルを検出

> [!NOTE]
> **LM Studio / vLLM / AnythingLLM** のローカル LLM は OpenAI 形式の Function Calling で Vault ツールを利用できます — ツール対応モデルでは既定で有効です。モデルが初回のツール送信を拒否した場合は自動的にフラグが立ち、以降のターンはマーカー方式のスキルモードにフォールバックします。**設定 → ローカル LLM → ツールを再有効化** で再試行可能。
>
> これらのツールには **設定 → Workspace → LLM の Vault tool 許可フォルダ** が適用されます。API プロバイダーや LLM から起動された skill workflow と同じフォルダ制限です。
>
> **Ollama** と **OpenCode (Local)** は引き続きマーカーモードのみです。これらのフレームワークではノート操作にワークフローまたは RAG を使用してください。

#### OpenCode ローカルサーバー

OpenCode フレームワークは、ローカルで起動した `opencode serve` に接続します。OpenAI 互換の `/v1/chat/completions` ではなく OpenCode 独自の HTTP API を利用し、ストリーミングは `/global/event` SSE 経由で行います。

##### macOS / Linux

1. OpenCode CLI をインストール：
   ```bash
   curl -fsSL https://opencode.ai/install | bash
   ```
2. サーバーを起動：
   ```bash
   opencode serve
   ```
   既定で `http://localhost:4096` で待ち受けます。
3. プラグイン設定 → **ローカル LLM** で **OpenCode (Local)** を選択し、URL は既定の `http://localhost:4096` のまま **Fetch models** をクリックすると、サーバーからプロバイダーとモデルの一覧を取得します。
4. モデルは `<providerID>/<modelID>` 形式（例：`google/gemini-flash-lite-latest`）で表示されます。使うモデルを選んで保存してください。

##### Windows（WSL）

Windows では[公式ドキュメント](https://opencode.ai/docs/ja/windows-wsl)で **WSL 経由の利用が推奨**されています（ファイルシステム性能とツール互換性のため）。Obsidian は Windows ホスト側で動くので、サーバーを外部から到達できるアドレスにバインドし、**必ずパスワードで保護**してください。

1. WSL をインストール（Microsoft の[公式ガイド](https://learn.microsoft.com/windows/wsl/install)）し、WSL ターミナルを開く。
2. WSL 内で OpenCode をインストール：
   ```bash
   curl -fsSL https://opencode.ai/install | bash
   ```
3. パスワード付きで、すべてのインターフェースにバインドして起動：
   ```bash
   OPENCODE_SERVER_PASSWORD='your-password' opencode serve --hostname 0.0.0.0 --port 4096
   ```
   WSL2 は `localhost` を Windows ホストへ自動転送するため、Obsidian からは `http://localhost:4096` で接続できます。解決できない場合は WSL で `hostname -I` を実行し、表示された IP を使って `http://<wsl-ip>:4096` を指定してください。
4. プラグイン設定 → **ローカル LLM** → **OpenCode (Local)** で：
   - **Base URL**: `http://localhost:4096`（または WSL の IP）
   - **Username**: `opencode`（既定値。`OPENCODE_SERVER_USERNAME` を設定した場合はその値）
   - **Password**: `OPENCODE_SERVER_PASSWORD` に設定した値

   **Fetch models** をクリックし、`<providerID>/<modelID>` 形式のモデルを選んで保存してください。

### CLI モード（Antigravity / Claude / Codex）

**Antigravity CLI:**

1. [Antigravity CLI](https://antigravity.google) をインストール
2. `agy` で認証
3. Antigravity CLI セクションで「Verify」をクリック

チャットには `--input-format stream-json` に対応した `agy` が必要です。各ターンで、設定した件数の過去メッセージを送ります。Google 検索で自動保存が無効になったチャットでは、CLI 側の履歴に過去の会話が残らないよう、今回のメッセージだけを渡します。テキスト添付は本文に含め、それ以外の添付は CLI が読める一時フォルダーにコピーし、リクエスト終了時に削除します。読み取れるファイル形式は CLI とモデルによって異なります。過去の添付は新しい順に合計 16 MiB（base64）まで送ります。

**Claude CLI:**

1. [Claude Code](https://github.com/anthropics/claude-code) をインストール: `npm install -g @anthropic-ai/claude-code`
2. `claude` で認証
3. Claude CLI セクションで「Verify」をクリック
4. チャットのモデル一覧で **Claude CLI** を選ぶと、いつもの入力欄から `claude -p` でメッセージを送信でき、返信も同じチャットに表示されます。

通常チャットでは Vault を作業ディレクトリとし、LLM Hub は Vault 内の読み取りを事前に許可します。Claude Code で追加の作業ディレクトリを明示した場合は、その権限設定が適用されます。今回添付したファイルはすべて送信します。過去の画像・PDF・テキストは、base64 換算で合計 16 MiB に収まるものを新しい順に再送します。

**Codex CLI:**

1. [Codex CLI](https://github.com/openai/codex) をインストール: `npm install -g @openai/codex`
2. `codex` で認証
3. Codex CLI セクションで「Verify」をクリック

**CLI の制限:** Vault ツール非対応、Web 検索なし、デスクトップ版のみ

**対話型ターミナル:** コマンドパレットの **LLM Hub: Open CLI terminal** から、Vault フォルダを作業ディレクトリにして Claude Code を別に起動できます。

> [!NOTE]
> **CLI のみの利用:** API キーなしで CLI モードを使用できます。CLI ツールをインストールして Verify するだけです。

**カスタム CLI パス:** CLI の自動検出に失敗した場合は、Verify ボタンの横にある歯車アイコン（⚙️）をクリックして、CLI パスを手動で指定できます。プラグインはバージョンマネージャー（nodenv、nvm、volta、fnm、asdf、mise）を含む一般的なインストールパスを自動検索します。

<details>
<summary><b>Windows: CLI パスの確認方法</b></summary>

Leave the CLI path empty and click **Verify** — the plugin looks for `agy` on PATH. Claude's standalone installer at `%LOCALAPPDATA%\Programs\claude\claude.exe` is also picked up automatically.

自動検出に失敗した場合のみ、カスタム CLI パスを指定してください。以下のいずれでも動作します（上が最も安全）:

1. **`.exe` executable** — e.g. `C:\Users\YourName\AppData\Local\Programs\Antigravity\agy.exe`. Runs directly.
2. **`.exe` 実行ファイル** — 例: `C:\Users\YourName\AppData\Local\Programs\claude\claude.exe`。直接実行。
3. **`.cmd` / `.bat` ラッパー** — 例: `C:\Users\YourName\AppData\Roaming\npm\agy.cmd`。`cmd.exe` 経由での実行が必須となるため、プロンプト内の `&`、`|`、`>`、`^`、`%VAR%` 等が誤動作する可能性があります。

PowerShell で `Get-Command agy` / `Get-Command claude` / `Get-Command codex` を実行するとラッパーのパスが表示されます。それを直接指定する（選択肢 3）か、隣接する `.js` / `.exe` に辿ってより安全な選択肢を選んでください。
</details>

<details>
<summary><b>macOS / Linux: CLI パスの確認方法</b></summary>

1. ターミナルを開いて以下を実行：
   ```bash
   which agy
   ```
2. 表示されたパス（例: `/home/user/.local/bin/agy`）を CLI パス設定に入力

Claude CLI の場合は `which claude`、Codex CLI の場合は `which codex` を実行してください。

**Node.js バージョンマネージャー:** nodenv、nvm、volta、fnm、asdf、mise を使用している場合、プラグインは一般的な場所から node バイナリを自動検出します。検出に失敗した場合は、CLI スクリプトのパスを直接指定してください（例: `~/.local/bin/agy`）。
</details>

> [!TIP]
> **Claude CLI の履歴:** 通常チャットでは、Claude は応答中の会話をメモリに保持します。プラグインで保存した会話は LLM Hub のチャット履歴から開けます。

### ワークスペース設定

- **Workspace Folder** - チャット履歴と設定の保存先
- **チャット履歴を自動保存** - 復元可能な履歴をワークスペースフォルダに保存
- **チャット履歴の最大保存件数** - 上限超過時に古い自動履歴を削除。`0`は無制限
- **System Prompt** - AI への追加指示
- **Tool Limits** - 関数呼び出し制限の設定
- **Edit History** - AI による変更を追跡・復元

![ツール制限・編集履歴](docs/images/setting_tool_history.png)

### Chat 設定
- **チャットの手動保存先** - 「ノートとして保存」ボタンで使うVault相対フォルダ。空欄はVault直下
- `YYYYMMDD-HHmmss_チャットタイトル.md`形式で、frontmatterや復元用メタデータを含まない本文のみを出力

### 暗号化

チャット履歴とワークフロー実行ログを個別にパスワード保護。

**設定手順:**

1. プラグイン設定でパスワードを設定（公開鍵暗号方式で安全に保存）

![暗号化初期設定](docs/images/setting_initial_encryption.png)

2. 設定後、各ログタイプの暗号化を切り替え:
   - **AIチャット履歴を暗号化** - チャット会話ファイルを暗号化
   - **ワークフロー実行ログを暗号化** - ワークフロー履歴ファイルを暗号化。暗号化ファイルを読み込んだ実行の履歴は、オンのときだけ保存し、オフなら有効化を促す通知を表示

![暗号化設定](docs/images/setting_encryption.png)

各設定は独立して有効/無効を切り替えできます。

**機能:**

- **個別制御** - どのログを暗号化するか選択可能（チャット、ワークフロー、または両方）
- **自動暗号化** - 設定に基づいて新規ファイルは保存時に暗号化
- **パスワードキャッシュ** - セッション中は一度入力すればOK
- **専用ビューア** - 暗号化ファイルはプレビュー付きの専用エディタで開く
- **復号オプション** - 必要に応じて個別ファイルの暗号化を解除

**仕組み:**

```
【セットアップ - パスワード設定時に1回だけ】
パスワード → 鍵ペア生成（RSA） → 秘密鍵を暗号化 → 設定に保存

【暗号化 - ファイルごと】
ファイル内容 → 新しいAES鍵で暗号化 → AES鍵を公開鍵で暗号化
→ ファイルに保存: 暗号化データ + 暗号化秘密鍵（設定からコピー） + salt

【復号】
パスワード + salt → 秘密鍵を復元 → AES鍵を復号 → ファイル内容を復号
```

- 鍵ペアは1回だけ生成（RSA生成は重い）、AES鍵はファイルごとに生成
- 各ファイルに保存: 暗号化コンテンツ + 暗号化秘密鍵（設定からコピー） + salt
- ファイルは自己完結型 — パスワードだけで復号可能、プラグイン依存なし

<details>
<summary>Python復号スクリプト（クリックで展開）</summary>

```python
#!/usr/bin/env python3
"""プラグインなしでLLM Hub暗号化ファイルを復号"""
import base64, sys, re, getpass
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.asymmetric import padding

def decrypt_file(filepath: str, password: str) -> str:
    with open(filepath, 'r') as f:
        content = f.read()

    # YAMLフロントマターを解析
    match = re.match(r'^---\n([\s\S]*?)\n---\n([\s\S]*)$', content)
    if not match:
        raise ValueError("無効な暗号化ファイル形式")

    frontmatter, encrypted_data = match.groups()
    key_match = re.search(r'key:\s*(.+)', frontmatter)
    salt_match = re.search(r'salt:\s*(.+)', frontmatter)
    if not key_match or not salt_match:
        raise ValueError("フロントマターにkeyまたはsaltがありません")

    enc_private_key = base64.b64decode(key_match.group(1).strip())
    salt = base64.b64decode(salt_match.group(1).strip())
    data = base64.b64decode(encrypted_data.strip())

    # パスワードから鍵を導出
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=100000)
    derived_key = kdf.derive(password.encode())

    # 秘密鍵を復号
    iv, enc_priv = enc_private_key[:12], enc_private_key[12:]
    private_key_pem = AESGCM(derived_key).decrypt(iv, enc_priv, None)
    private_key = serialization.load_der_private_key(base64.b64decode(private_key_pem), None)

    # 暗号化データを解析: key_length(2) + enc_aes_key + iv(12) + enc_content
    key_len = (data[0] << 8) | data[1]
    enc_aes_key = data[2:2+key_len]
    content_iv = data[2+key_len:2+key_len+12]
    enc_content = data[2+key_len+12:]

    # RSA秘密鍵でAES鍵を復号
    aes_key = private_key.decrypt(enc_aes_key, padding.OAEP(
        mgf=padding.MGF1(algorithm=hashes.SHA256()), algorithm=hashes.SHA256(), label=None))

    # コンテンツを復号
    return AESGCM(aes_key).decrypt(content_iv, enc_content, None).decode('utf-8')

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(f"使用法: {sys.argv[0]} <暗号化ファイル>")
        sys.exit(1)
    password = getpass.getpass("パスワード: ")
    print(decrypt_file(sys.argv[1], password))
```

必要: `pip install cryptography`

</details>

> **警告:** パスワードを忘れると、暗号化ファイルは復元できません。パスワードは安全に保管してください。

> **ヒント:** ディレクトリ内のすべてのファイルを一括暗号化するには、ワークフローを使用します。[Workflow Nodes](docs/okf/llm-hub-help/features/workflow-nodes.md#obsidian-command) の「ディレクトリ内の全ファイルを暗号化」の例を参照してください。

![ファイル暗号化ワークフロー](docs/images/enc.png)

**セキュリティ上のメリット:**

- **AIチャットからの保護** - 暗号化ファイルはAIのVault操作（`read_note`ツール）で読み取ることができません。これにより、APIキーなどの機密データがチャット中に誤って漏洩することを防ぎます。
- **ワークフローからのアクセス** - ワークフローでは`note-read`ノードを使用して暗号化ファイルを読み取れます。アクセス時にパスワードダイアログが表示され、入力後はセッション中キャッシュされます。
- **シークレットの安全な保管** - APIキーをワークフローに直接記述する代わりに、暗号化ファイルに保存できます。ワークフローはパスワード認証後に実行時にキーを読み取ります。

### セマンティック検索（RAG）

Vault のコンテンツを LLM の会話に注入するローカルベクトルベースの検索。外部 RAG サーバーは不要 — Embedding の生成と保存はすべてローカルで行われます。

**セットアップ：**

1. 設定 → RAG セクションに移動
2. 新しい RAG 設定を作成（`+` をクリック）
3. Embedding を設定：
   - **デフォルト（Gemini）：** Embedding Base URL を空のまま — Gemini API キーで Gemini Embedding API を使用
   - **カスタムサーバー（Ollama 等）：** Embedding Base URL を設定してモデルを選択
4. **Sync** をクリックして Vault からベクトルインデックスを構築
5. 検索メニューで RAG 設定を選択して有効化（Web Search は同時にチェック可能）

テキストのインデックスはMarkdown（`md`）、HTML（`html`、`htm`）、プレーンテキスト（`txt`）に対応し、大文字の拡張子も扱えます。どちらのEmbeddingプロバイダーでも利用でき、マルチモーダル設定は不要です。HTMLはMarkdownへ変換してから分割します。アップデート後に再同期すると、既存のHTML・テキストファイルも取り込まれます。

| 設定 | 説明 | デフォルト |
|------|------|-----------|
| **Embedding Base URL** | カスタム Embedding サーバー URL（空 = Gemini API） | 空 |
| **Embedding API Key** | 空欄の場合、Gemini キーを使うのは `https://generativelanguage.googleapis.com` のみです。他のサーバーで認証が必要な場合は、専用キーを入力してください。 | 空 |
| **Embedding Model** | Embedding 生成に使用するモデル名 | `gemini-embedding-2-preview` |
| **Chunk Size** | チャンクあたりの文字数 | 500 |
| **Chunk Overlap** | チャンク間のオーバーラップ | 100 |
| **PDF分割ページ数** | 埋め込みチャンクあたりのPDFページ数（1–6） | 6 |
| **Top K** | クエリごとに取得するチャンクの最大数 | 5 |
| **Score Threshold** | 結果に含める最小類似度スコア（0.0〜1.0） | 0.5 |
| **Target Folders** | インデックス対象を特定フォルダに限定（空 = すべて） | 空 |
| **Exclude Patterns** | インデックスからファイルを除外する正規表現パターン | 空 |

> **マルチモーダルインデックス**（画像、PDF、音声、動画）は、Gemini ネイティブ Embedding モデル（`gemini-embedding-*`）を使用している場合に自動的に有効になります。手動設定は不要です。

**大きな Vault と複数インデックス：**

大きな Vault では、フォルダごとに複数の RAG 設定を作成してそれぞれ同期し、別の RAG 設定で **内部を結合** を選択できます。同期済みの結合元設定を選ぶと、チャットや検索では 1 つの RAG 設定としてまとめて検索できます。結合用設定は、最初に選択した結合元設定の Embedding サーバー、API キー、モデルを使用します。

同期時は、変更されたファイルを少数ずつ処理・保存します。これは RAG の chunk size 設定とは別の、同期処理の保存単位です。大規模な初回同期中に Obsidian がクラッシュしても、次回は保存済みのインデックス状態から再開しやすくなります。

PDF のテキスト抽出に失敗した場合は、同期後に対象 PDF の一覧を表示し、checksum を保存します。その PDF はインデックス済みファイル一覧に `0 chunks` として表示され、PDF ファイル自体が変わらない限り次回以降の同期では再試行されません。再取り込みしたい場合は、PDF のファイル名を変更する、ファイルを更新する、または RAG インデックスを削除して再構築してください。

**外部インデックス：**

Vault からの同期の代わりに、事前構築済みのインデックスを使用：

1. **Index mode** を **外部** に設定
2. `index.json` と `vectors.bin` を含むインデックスディレクトリの絶対パスを 1 行に 1 つずつ入力
3. オプションでクエリ Embedding 用の Embedding Base URL を設定（空 = Gemini API）
4. Embedding モデルはインデックスファイルから自動検出

**仕組み：** RAG が有効な場合、チャットメッセージごとにローカルベクトル検索が実行されます。関連するチャンクがコンテキストとしてシステムプロンプトに注入されます。ソースはチャット UI に表示され、クリックすると参照先のノートが開きます。

#### ハイブリッド検索（BM25 + ベクトル + RRF）

RAG設定ごとに **ハイブリッド検索** を有効化できます（既定はオフ）。「RAG検索」タブでも、対象のインデックスを選び、名前の横の歯車から切り替えられます。キーワード検索とベクトル検索の順位をRRFで統合してからTop Kを適用します。**各検索の候補数** は既定30件、RRFのkは既定60です。類似度の閾値はベクトル候補だけに適用するため、閾値以下でもキーワード一致の候補を取得できます。統合後のスコアはcosine類似度ではなくRRFスコアです。

初回のハイブリッド検索または有効時の同期で、既存チャンクの本文から索引ファイルと同じ場所に `bm25.json` を自動構築します。再埋め込みは不要です。以降の同期では追加・変更・削除を反映します。結合索引と外部索引のBM25はメモリ上に構築し、外部ディレクトリには書き込みません。オフ時は従来のベクトル検索を使い、BM25キャッシュの読み書きも行いません。

日本語などCJKは `Intl.Segmenter` の単語分割を使い、未対応環境では重なりのある2文字区切りに切り替えます。`PRJ-123` や `snake_case` は識別子全体と分割した要素の両方を保持します。2文字区切りはメモリ消費が増え、部分語にも一致します。クエリの埋め込みは引き続き必要です。GeminiネイティブのPDFチャンクは本文ではなくラベルだけのため、キーワード検索には制約があります。既存のキーワード検索・フィルタの動作は変わりません。

#### Jev・GeminiによるRAG結果の並べ替え

**設定 → RAG判定 → 判定モデル** で、JevまたはGemini Decisions API（`gemini-decision-2` 固定）を選べます。Jevは直接のAPIキーか選択済みのOpenRouterキーがある場合、GeminiはAPIプロバイダーにキーが登録済みなら表示します。チャット用モデルの選択・プロバイダーの有効化・チャット用の検証は不要です。Chat・RAG Search・Workflow・Discord・ライブ会話のRAG検索で共通です。Gemini Decision 1を選択済みの場合は、同じアカウントでDecision 2を使います。Jevの設定は変わりません。選択したプロバイダーやキーを削除すると、利用可能なモデルを選び直すまで判定は無効になります。

索引ごとの **判定モデルでRAG結果を並べ替える** ON／OFFトグルと、**回答が見つかるまで検索する** チェックボックスを使います。設定UIは従来と同じ構成で、フィルタ／リランクのモード選択や候補数の入力欄はありません。既存のJevフィルタがONなら、そのまま採点・並べ替えが有効になります。新規索引は既定OFFです。索引ごとの指定がない古い設定だけ、以前の全体ON／OFFを引き継ぎます。

選択したモデルの関連度は0 無関係／1 キーワードだけ一致／2 部分的に有用／3 クエリに直接回答の0〜3点です。小数も使われます。点数が高い順に並べ、同点は元の検索順位を保ち、最大Top K件を返します。confidenceは順位付けに使いません。検索結果には元の検索スコアと別に関連度の点数を3点満点で表示します。

**回答が見つかるまで検索する** がONなら、候補を次のグループへと順に採点し、**2点以上**が見つかった最初のグループで止めます。そのグループの2点以上の結果だけを採点順に最大Top K件返し、候補が尽きても見つからなければ結果は空になります。OFFなら1グループだけ採点し、2点未満も含めて上位Top K件を返します。内部の候補グループは既定40件、最低Top K件です。追加のUI設定ではありません。

判定のON／OFF、Top K、回答が見つかるまで検索する設定はChat・RAG Search・Workflow・Discordで共有します。ChatではRAG Top Kの横にチェックボックスが表示されます。Workflowのcommandノードは `ragSearchUntilFound: true` または `false` で上書きでき、未指定なら索引の保存値に従います。RAG Searchの歯車内も同じ並べ替えトグルを使います。

テキスト候補は1グループ1リクエストで採点します。PDFは該当ページの抽出テキストを優先し、スキャンPDFや画像は個別の画像付きリクエストを使います。採点や画像準備に失敗した場合は、それ以上の検索を止めて元の検索順位のTop K件を返します。未採点を低得点とは扱いません。各グループの採点には `Retry-After` の待機も含めて20秒の期限を設け、成功した採点は10分間メモリにキャッシュします。

設定済みのクラウドAPIを使うため、候補数や繰り返すグループが増えるほど時間と料金が増えます。OpenRouterのDecisionsはalpha版です。Jevの接続は設定 → RAG判定で設定します。

- [TypeSafe公式コンソール](https://console.typesafe.ai/)のAPIキーを入力します。直接接続では[公式System One API](https://docs.typesafe.ai/api/system-one)を使います。
- または、OpenRouterのキーが登録済みなら **OpenRouterのキーを使う** を有効にします。

Geminiは専用の `https://generativelanguage.googleapis.com/v1beta/decisions` に `gemini-decision-2`・`input`・Score形式の `questions` を送り、`answers` から採点結果を読み取ります。関連度の基準・タイムアウト・キャッシュ・画像処理・失敗時の動作はJevと共通です。

![JevのRAG設定](docs/images/jev_setting.png)

### RAG Search タブ

**RAG Search** タブは、RAG 結果の検索、フィルタリング、編集、および Chat や Discussion への送信のための専用インターフェースを提供します。

![RAG Search](docs/images/rag-search.png)

- **セマンティック検索** — Top K とスコア閾値を調整可能
- **キーワードフィルター** — 検索後に結果を絞り込み
- **チャンクエディター** — 前後のチャンク読み込み（前へ/次へ）とオーバーラップ除去
- **Chat または Discussion に送信** — 選択した結果が編集可能な添付ファイルとして追加
- **インデックス設定**（歯車アイコン）— チャンクサイズ、オーバーラップ、対象フォルダ、同期などを設定

> 詳細は [RAG Search ドキュメント](docs/okf/llm-hub-help/features/rag-search.md)をご覧ください。

### スラッシュコマンド

- `/` で呼び出すカスタムプロンプトテンプレートを定義
- コマンドごとにモデルと検索設定を指定可能

![スラッシュコマンド](docs/images/setting_slash_command.png)

## 動作要件

- Obsidian 1.13.0 以上（デスクトップ、iOS、Android）
- チャットには API プロバイダーの設定が必要です。デスクトップではローカル LLM や CLI も選べます。

### モバイル対応（試験版）

**iOS・Android** でも、API モデルとのチャット、RAG による Vault 検索、ワークフローの編集・実行ができます。

| iPhone のチャット画面 | iPhone のワークフロー編集画面 |
| :---: | :---: |
| <img src="docs/images/mobile-chat.png" width="280" alt="OpenAI のモデルを選択し、添付、Vault ツール、検索、スキルの操作欄を表示したチャット画面"> | <img src="docs/images/mobile-workflow.png" width="280" alt="generate_html という script ノードと実行・履歴ボタンを表示した calendar ワークフロー"> |

**設定 → LLM Hub → API プロバイダー** でプロバイダーを追加し、キーを検証してモデルを有効にします。Gemini、OpenAI、Anthropic、OpenRouter、Grok、互換 API への通信には Obsidian の HTTP 機能を使います。SecretStorage を使う場合は端末ごとにキーを入力してください。

- 送信ボタンの横にある斜めの矢印をタップすると、キーボードの上にメッセージ入力欄だけを拡大できます。内向きの矢印で下書きを残したまま会話に戻れます。通常表示でも入力中はモデルやスキルの欄が隠れます。会話を広く読みたいときは下向きの矢印で入力欄全体を折りたためます。
- チャットの回答は受信後にまとめて表示します。停止ボタンを押すと端末側で待機を終了しますが、プロバイダー側で処理が続くことがあります。
- Vault 内の RAG 索引は必要なときに読み込み、キャッシュは 1 件に絞ります。特に結合索引やメディアファイルを使う場合は、小さなフォルダから試してください。
- ワークフローでは API モデル、HTTP MCP、`script` ノードによるサンドボックス内の JavaScript 実行を利用できます。CLI、端末パネル、ローカル LLM 設定、stdio MCP、スキルの外部スクリプト、`shell` ノード、Vault 外の RAG 索引はデスクトップ専用です。
- モバイルでは設定した API に直接接続します。デスクトップのプロキシ設定は適用されません。

## プライバシー

**ローカルに保存されるデータ：**

- API キー（Obsidian 設定に保存）
- チャット履歴（Markdown ファイル、暗号化オプションあり）
- ワークフロー実行履歴（暗号化オプションあり）
- RAG ベクトルインデックス（ワークスペースフォルダに保存）
- 暗号化キー（秘密鍵はパスワードで暗号化）

**LLM プロバイダーに送信されるデータ：**

- チャットメッセージと添付ファイルは、設定された API プロバイダー（Gemini、OpenAI、Anthropic、OpenRouter、Grok、またはカスタムエンドポイント）に送信されます
- 内蔵検索は選択中のモデルのサービスを使用します。Tavily／Brave Searchを選択した場合、検索クエリはそのサービスに送信され、取得結果はツールの参照情報としてモデルに送信されます。Geminiのテキストチャットで内蔵検索を使うと、検索クエリはGoogleに送信されます。
- ローカル LLM プロバイダーはローカルサーバーにのみデータを送信します

**サードパーティサービスへの送信：**

- ワークフローの `http` ノードは、ワークフローで指定された任意の URL にデータを送信できます

**デスクトップ版のファイルアクセスとコマンド実行**

- 外部 RAG は Node.js の `fs` を使って、保管庫の外にあるインデックスや元ファイルを読み込みます。CLI 連携でも、実行ファイルの検索や、プロンプト・設定・添付ファイル用の一時ファイルの作成に `fs` を使います。
- CLI プロバイダー、ターミナル、stdio MCP サーバー、スキルのスクリプト、ワークフローの `shell` ノードは、`child_process` を使ってローカルのプログラムを起動できます。プログラムはユーザーの権限で動作するため、有効化や実行の前にコマンドとスクリプトの内容を確認してください。

**Discord bot（オプション）：**

- 有効にすると、プラグインは WebSocket Gateway 経由で Discord に接続し、ユーザーメッセージを設定済みの LLM プロバイダーに送信します
- Bot token は Obsidian の設定に保存されます
- Discord チャンネルのメッセージコンテンツは LLM で処理されます — アクセスを制限するには許可チャンネル/ユーザーを設定してください

**MCP サーバー（オプション）：**

- ワークフローの `mcp` ノードでは接続先のURLを指定します。`command` ノードの `mcpServers` にはプラグイン設定に登録したサーバーを指定できます。
- MCP サーバーは追加のツールと機能を提供する外部サービスです

**セキュリティに関する注意：**

- 実行前にワークフローを確認してください。`http` ノードは Vault データを外部エンドポイントに送信できます
- ワークフローの `note` ノードはデフォルトで書き込み前に確認ダイアログを表示します
- `confirmEdits: false` を設定したスラッシュコマンドは、Apply/Discard ボタンを表示せずにファイル編集を自動適用します
- 機密情報の管理：API キーやトークンをワークフロー YAML（`http` ヘッダー、`mcp` 設定など）に直接記載しないでください。代わりに暗号化ファイルに保存し、`note-read` ノードで実行時に読み込んでください。ワークフローはパスワード入力で暗号化ファイルを読み取れます。

データ保持ポリシーについては各プロバイダーの利用規約を参照してください。

## ライセンス

MIT

## リンク

- [Gemini API ドキュメント](https://ai.google.dev/docs)
- [OpenAI API ドキュメント](https://platform.openai.com/docs)
- [Anthropic API ドキュメント](https://docs.anthropic.com)
- [OpenRouter ドキュメント](https://openrouter.ai/docs)
- [Ollama](https://ollama.com)
- [Obsidian プラグインドキュメント](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)

## サポート

このプラグインが役に立ったら、コーヒーをおごってください！

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-yellow?logo=buymeacoffee)](https://buymeacoffee.com/takeshy)

Web検索の設定では、選択中の外部検索サービスのAPIキーの下に使用量を表示します。Tavilyは **残りクレジットを表示** ボタンを押したときだけ取得し、プラン・APIキー・従量課金枠を分けて表示します。Braveは実際の検索時に取得した残り回数と取得日時を表示し、確認用の追加検索は実行しません。取得情報はAPIキーごとにメモリに保持し、プラグイン再読み込みで消去します。Braveの値はリクエスト枠であり、金額としての残高ではありません。
