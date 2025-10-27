# Intercom Daily Conversation Summary - プロジェクト全体像

## プロジェクト概要

IntercomのAPIを利用して、指定した日付の中で新規作成もしくは更新されたお問い合わせの情報を取得し、Gemini APIを使用してサマリーを自動生成するCLIツールです。

### 目的
- カスタマーサポートチームの業務効率化
- 日次の問い合わせ内容を簡潔に把握できるようにする
- AIによる自動要約で、重要なトレンドや問題を迅速に特定

## 主な機能

### 1. Intercom API連携
- 指定日付範囲での会話データ取得
- 新規作成された会話の取得
- 更新された会話の取得
- 会話の詳細情報（メッセージ履歴、ステータス、タグ等）の取得

### 2. Gemini API連携
- 取得した会話データの要約生成
- 複数の会話をまとめた日次サマリーの作成
- 重要なトピックやトレンドの抽出

### 3. CLIインターフェース
- コマンドライン引数での日付指定
- 出力形式の選択（テキスト、JSON、Markdown等）
- 設定ファイルによるAPI認証情報の管理

## 技術スタック

### 言語・ランタイム
- **TypeScript**: 型安全性とメンテナビリティを重視
- **Node.js**: サーバーサイドJavaScriptランタイム

### 主要ライブラリ（予定）
- **Commander.js / yargs**: CLIフレームワーク
- **Intercom Node SDK**: Intercom API クライアント
- **Google Generative AI SDK**: Gemini API クライアント
- **dotenv**: 環境変数管理
- **date-fns / dayjs**: 日付処理

### 開発ツール
- **ts-node**: TypeScript実行環境
- **ESLint / Prettier**: コード品質・フォーマット
- **Jest**: テストフレームワーク

## アーキテクチャ設計

```
┌─────────────┐
│     CLI     │  コマンドライン引数の解析
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Controller │  メイン処理の制御
└──────┬──────┘
       │
       ├─────────────┐
       ▼             ▼
┌─────────────┐  ┌─────────────┐
│  Intercom   │  │   Gemini    │
│   Service   │  │   Service   │
└─────────────┘  └─────────────┘
       │             ▲
       └─────────────┘
              │
              ▼
       ┌─────────────┐
       │   Output    │  結果の整形・出力
       └─────────────┘
```

### レイヤー構成
1. **CLIレイヤー**: コマンドライン引数の解析とバリデーション
2. **コントローラーレイヤー**: ビジネスロジックの制御
3. **サービスレイヤー**: 外部API連携
4. **出力レイヤー**: 結果の整形と表示

## ディレクトリ構造（予定）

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
│       └── gemini.ts
├── tests/                  # テストコード
├── internal-docs/          # 内部ドキュメント
│   ├── keikaku.md
│   └── project-overview.md
├── package.json
├── tsconfig.json
├── .env.example            # 環境変数のサンプル
└── README.md
```

## 実装予定の機能詳細

### Phase 1: 基本機能
- [ ] プロジェクト初期設定（package.json, tsconfig.json）
- [ ] Intercom API連携の実装
- [ ] Gemini API連携の実装
- [ ] 基本的なCLIインターフェース
- [ ] 日付指定機能

### Phase 2: 機能拡張
- [ ] 出力形式のカスタマイズ
- [ ] フィルタリング機能（タグ、ステータス等）
- [ ] エラーハンドリングの改善
- [ ] ログ機能

### Phase 3: 最適化
- [ ] APIリクエストの最適化（ページネーション、レート制限対応）
- [ ] キャッシュ機能
- [ ] パフォーマンス改善
- [ ] テストの充実

## 環境変数

必要な環境変数：

```
INTERCOM_ACCESS_TOKEN=your_intercom_access_token
GEMINI_API_KEY=your_gemini_api_key
```

## 使用例（予定）

```bash
# 今日の会話をサマリー
$ npm start -- --date today

# 特定の日付を指定
$ npm start -- --date 2025-10-26

# 日付範囲を指定
$ npm start -- --from 2025-10-20 --to 2025-10-26

# JSON形式で出力
$ npm start -- --date today --format json
```

## セキュリティ考慮事項

- API認証情報は環境変数で管理（.envファイル、Gitにはコミットしない）
- APIキーの定期的なローテーション推奨
- レート制限の遵守
- 個人情報を含む会話データの適切な取り扱い

## 今後の拡張可能性

- Slack/Discord等への通知機能
- 定期実行機能（cron連携）
- ダッシュボード機能（Web UI）
- 他のカスタマーサポートツールとの連携
- 多言語対応

## 参考リンク

- [Intercom API Documentation](https://developers.intercom.com/docs/)
- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
