# Intercom Daily Conversation Summary

IntercomのAPIを利用して、指定した日付の中で新規作成もしくは更新されたお問い合わせの情報を取得し、Gemini APIでサマリーを作成するCLIツールです。

## 特徴

- Intercom APIから会話データを自動取得
- Gemini AIによる自動要約生成
- 日付範囲指定に対応
- 複数の出力形式（テキスト、JSON、Markdown）
- タグやステータスによるフィルタリング
- コマンドラインから簡単に実行可能

## 必要要件

- Node.js >= 18.0.0
- Intercom アクセストークン
- Gemini API キー

## インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd intercom-daly-conversation-summary

# 依存関係をインストール
npm install
```

## 設定

### 環境変数の設定

`.env.example` をコピーして `.env` ファイルを作成します：

```bash
cp .env.example .env
```

`.env` ファイルを編集して、必要な認証情報を設定します：

```env
INTERCOM_ACCESS_TOKEN=your_intercom_access_token_here
GEMINI_API_KEY=your_gemini_api_key_here

# オプション: Intercom App ID（会話へのリンクを生成するため）
INTERCOM_APP_ID=your_app_id_here
```

### API キーの取得方法

#### Intercom Access Token

1. [Intercom Developer Hub](https://app.intercom.com/a/apps/_/developer-hub/app-packages) にアクセス
2. アプリを作成または既存のアプリを選択
3. Access Token を生成してコピー

#### Intercom App ID（オプション）

Intercom App IDを設定すると、サマリーの各トピックに会話へのリンクが含まれます。

1. Intercomにログイン
2. URLを確認: `https://app.intercom.com/a/apps/YOUR_APP_ID/...`
3. URLの `YOUR_APP_ID` 部分をコピー

#### Gemini API Key

1. [Google AI Studio](https://makersuite.google.com/app/apikey) にアクセス
2. API キーを作成してコピー

## ビルド

TypeScriptのコードをコンパイルします：

```bash
npm run build
```

## 使い方

### 基本的な使い方

```bash
# 今日の会話のサマリーを生成
npm run dev -- generate --date today

# または
npm start -- generate --date today
```

### コマンド

#### `generate` - サマリーの生成

会話データを取得してAIサマリーを生成します。

```bash
npm run dev -- generate [options]
```

**オプション:**

- `-d, --date <date>` - 特定の日付を指定（YYYY-MM-DD、"today"、"yesterday"）
- `--from <date>` - 開始日（YYYY-MM-DD）
- `--to <date>` - 終了日（YYYY-MM-DD）
- `--hours <hours>` - 現時点から何時間前までの会話を対象とするか（例: 24で過去24時間）
- `-f, --format <format>` - 出力形式（text、json、markdown）デフォルト: text
- `-o, --output <file>` - 出力ファイルパス（指定しない場合は標準出力）
- `-t, --tags <tags>` - タグでフィルタ（カンマ区切り）
- `-s, --state <state>` - ステータスでフィルタ（open、closed、all）デフォルト: all

**注意:** `--hours`オプションは`--date`、`--from`、`--to`と併用できません。

**使用例:**

```bash
# 今日の会話のサマリーを生成
npm run dev -- generate --date today

# 昨日の会話のサマリーを生成
npm run dev -- generate --date yesterday

# 特定の日付のサマリーを生成
npm run dev -- generate --date 2025-10-20

# 日付範囲を指定
npm run dev -- generate --from 2025-10-20 --to 2025-10-26

# 過去24時間の会話のサマリーを生成
npm run dev -- generate --hours 24

# 過去12時間の会話のサマリーを生成
npm run dev -- generate --hours 12

# Markdown形式で出力
npm run dev -- generate --date today --format markdown

# ファイルに保存
npm run dev -- generate --date today --output summary.txt

# タグでフィルタ
npm run dev -- generate --date today --tags bug,feature

# オープンな会話のみ
npm run dev -- generate --date today --state open

# JSON形式でファイルに保存
npm run dev -- generate --date today --format json --output summary.json

# 過去48時間の会話をMarkdown形式でファイルに保存
npm run dev -- generate --hours 48 --format markdown --output summary.md
```

#### `count` - 会話数のカウント

指定した条件に一致する会話の数を表示します。

```bash
npm run dev -- count [options]
```

**オプション:**

- `-d, --date <date>` - 特定の日付を指定
- `--from <date>` - 開始日
- `--to <date>` - 終了日
- `--hours <hours>` - 現時点から何時間前までの会話を対象とするか
- `-t, --tags <tags>` - タグでフィルタ
- `-s, --state <state>` - ステータスでフィルタ

**注意:** `--hours`オプションは`--date`、`--from`、`--to`と併用できません。

**使用例:**

```bash
# 今日の会話数をカウント
npm run dev -- count --date today

# 日付範囲でカウント
npm run dev -- count --from 2025-10-20 --to 2025-10-26

# 過去24時間の会話数をカウント
npm run dev -- count --hours 24

# 過去12時間のオープンな会話のみカウント
npm run dev -- count --hours 12 --state open
```

## 出力形式

各トピック、緊急の問題、トレンドには、関連する会話へのリンクが含まれます（INTERCOM_APP_IDが設定されている場合）。

### テキスト形式（デフォルト）

```
================================================================================
Daily Conversation Summary
Generated at: 2025-10-27 12:00:00
================================================================================

SUMMARY
--------------------------------------------------------------------------------
今日は合計5件の問い合わせがありました...

KEY TOPICS
--------------------------------------------------------------------------------
1. ログイン問題
   - https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/123
   - https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/456
2. 機能リクエスト
   - https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/789
3. バグレポート
   - https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/321
...
```

### JSON形式

```json
{
  "summary": "今日は合計5件の問い合わせがありました...",
  "keyTopics": [
    {
      "topic": "ログイン問題",
      "conversationIds": ["123", "456"]
    },
    {
      "topic": "機能リクエスト",
      "conversationIds": ["789"]
    }
  ],
  "urgentIssues": [
    {
      "topic": "重大なバグ報告",
      "conversationIds": ["321"]
    }
  ],
  "trends": [
    {
      "topic": "ログイン関連の問い合わせが増加",
      "conversationIds": ["123", "456"]
    }
  ],
  "generatedAt": "2025-10-27T12:00:00.000Z"
}
```

### Markdown形式

```markdown
# Daily Conversation Summary

**Generated at:** 2025-10-27 12:00:00

## Summary

今日は合計5件の問い合わせがありました...

## Key Topics

- **ログイン問題**
  - [View conversation](https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/123)
  - [View conversation](https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/456)
- **機能リクエスト**
  - [View conversation](https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/789)
- **バグレポート**
  - [View conversation](https://app.intercom.com/a/apps/your_app_id/inbox/inbox/conversation/321)
```

## プロジェクト構造

```
intercom-daly-conversation-summary/
├── src/
│   ├── cli/                # CLI関連
│   │   └── index.ts        # エントリーポイント
│   ├── services/           # サービスレイヤー
│   │   ├── intercom.ts     # Intercom API連携
│   │   └── gemini.ts       # Gemini API連携
│   ├── controllers/        # コントローラーレイヤー
│   │   └── summary.ts      # サマリー生成制御
│   ├── utils/              # ユーティリティ
│   │   ├── config.ts       # 設定管理
│   │   ├── date.ts         # 日付処理
│   │   └── output.ts       # 出力処理
│   └── types/              # 型定義
│       ├── intercom.ts
│       ├── gemini.ts
│       └── config.ts
├── tests/                  # テストコード
├── internal-docs/          # 内部ドキュメント
├── dist/                   # ビルド出力
├── package.json
├── tsconfig.json
├── .env                    # 環境変数（gitignore）
├── .env.example            # 環境変数のサンプル
└── README.md
```

## 開発

### 開発モードで実行

```bash
npm run dev -- generate --date today
```

### ビルド

```bash
npm run build
```

### リント

```bash
npm run lint
```

### フォーマット

```bash
npm run format
```

### テスト

```bash
npm test
```

## トラブルシューティング

### APIキーが認識されない

`.env` ファイルがプロジェクトルートに存在し、正しく設定されているか確認してください。

### Intercom APIエラー

- アクセストークンが有効か確認
- 適切な権限が付与されているか確認
- APIレート制限に達していないか確認

### Gemini APIエラー

- APIキーが有効か確認
- Google Cloud プロジェクトでGemini APIが有効化されているか確認

## ライセンス

ISC

## 参考リンク

- [Intercom API Documentation](https://developers.intercom.com/docs/)
- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
