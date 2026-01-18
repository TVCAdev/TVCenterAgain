# ベースイメージとしてNode.jsの最新版を使用
FROM docker.io/library/node:latest AS base

# pnpmを有効化
RUN npm install -g pnpm


# ビルドステージ
FROM base AS builder

WORKDIR /usr/src/app


### shared-hono ###
# 依存関係定義ファイルを先にコピーしてキャッシュを効かせる
COPY shared/hono/package.json shared/hono/pnpm-lock.yaml ./shared/hono/

# 依存関係をインストール
RUN cd shared/hono && pnpm install --ignore-scripts

# iuout_hono用ロードコード、型情報をコピーする
COPY shared/hono/index.js ./shared/hono/
COPY shared/hono/index.d.ts ./shared/hono/

# 本番用にdevDependenciesを削除
RUN cd shared/hono && pnpm prune --prod


### shared-commons ###
# 依存関係定義ファイルを先にコピーしてキャッシュを効かせる
COPY shared/commons/package.json shared/commons/pnpm-lock.yaml ./shared/commons/

# 依存関係をインストール
RUN cd shared/commons && pnpm install --ignore-scripts

# shared_commonsロードコード、型情報をコピーする
COPY shared/commons/commons.ts ./shared/commons/
COPY shared/commons/commons.d.ts ./shared/commons/
COPY shared/commons/tsconfig.json ./shared/commons/

# TypeScriptをコンパイル
RUN cd shared/commons && pnpm exec tsc

# 本番用にdevDependenciesを削除
RUN cd shared/commons && pnpm prune --prod


### shared-prisma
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


# Prisma Clientの作成が終わったので、続いてinout_honoの作業を行う
# 依存関係定義ファイルを先にコピーしてキャッシュを効かせる
COPY inout_hono/package.json inout_hono/pnpm-lock.yaml ./inout_hono/

# 依存関係をインストール
RUN cd inout_hono && pnpm install --ignore-scripts

# プロジェクト全体のソースコードをコピー
COPY inout_hono/src ./inout_hono/src
COPY inout_hono/tsconfig.json ./inout_hono/

# TypeScriptをコンパイル
RUN cd inout_hono && pnpm exec tsc

# 本番用にdevDependenciesを削除
RUN cd inout_hono && pnpm prune --prod



# 本番ステージ
FROM base AS production

WORKDIR /usr/src/app

# ビルドステージから必要なファイルのみをコピー
COPY --from=builder /usr/src/app/inout_hono ./inout_hono
COPY --from=builder /usr/src/app/shared/prisma ./shared/prisma
COPY --from=builder /usr/src/app/shared/hono ./shared/hono

# 環境変数からポート番号を取得（デフォルトは30010）
EXPOSE ${INOUT_HONO_PORT:-30010}

# アプリケーションの実行
CMD ["node", "inout_hono/src/inout_hono.js"]
