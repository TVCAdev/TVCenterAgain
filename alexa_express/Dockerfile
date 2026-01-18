# ベースイメージとしてNode.jsの最新版を使用
FROM docker.io/library/node:latest AS base

# pnpmを有効化
RUN npm install -g pnpm


# ビルドステージ
FROM base AS builder

WORKDIR /usr/src/app

# 依存関係定義ファイルを先にコピーしてキャッシュを効かせる
COPY shared/prisma/package.json shared/prisma/pnpm-lock.yaml ./shared/prisma/

# 依存関係をインストール
RUN cd shared/prisma && pnpm install --ignore-scripts

# スキーマファイルをコピーする
COPY shared/prisma/prisma ./shared/prisma/prisma

# Prisma Clientを生成
RUN cd shared/prisma && pnpm exec prisma generate --schema=./prisma/schema.prisma

# 本番用にdevDependenciesを削除
RUN cd shared/prisma && pnpm prune --prod


# Prisma Clientの作成が終わったので、続いてalexa_expressの作業を行う
# 依存関係定義ファイルを先にコピーしてキャッシュを効かせる
COPY alexa_express/package.json alexa_express/pnpm-lock.yaml ./alexa_express/

# 依存関係をインストール
RUN cd alexa_express && pnpm install --ignore-scripts

# プロジェクト全体のソースコードをコピー
COPY alexa_express/*.ts alexa_express/tsconfig.json ./alexa_express/

# TypeScriptをコンパイル
RUN cd alexa_express && pnpm exec tsc

# 本番用にdevDependenciesを削除
RUN cd alexa_express && pnpm prune --prod



# 本番ステージ
FROM base AS production

WORKDIR /usr/src/app

# ビルドステージから必要なファイルのみをコピー
COPY --from=builder /usr/src/app/alexa_express ./alexa_express
COPY --from=builder /usr/src/app/shared/prisma ./shared/prisma

# 環境変数からポート番号を取得（デフォルトは30001）
EXPOSE ${ALEXA_EXPRESS_PORT:-30001}

# アプリケーションの実行
CMD ["node", "alexa_express/alexa_express.js"]
