import { NextResponse } from "next/server";
import { headers } from 'next/headers'
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from 'location_express/location_express';

export async function GET() {

    // access_tokenを取得
    const headersList = await headers();
    const authHeader = headersList.get('Authorization')

    // Authorizationがセットされていない場合は401エラー
    // ここでは、access_tokenの妥当性をチェックしない
    // authHeader変数の期待値は"Bearer access_tokenの値"
    if (!authHeader) {
        return new NextResponse(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    // 環境変数AUTH_GOOGLE_IDがセットされていなければエラー
    if (!process.env.AUTH_GOOGLE_ID) {
        return new NextResponse(JSON.stringify({ error: "Environment AUTH_GOOGLE_ID is not set." }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        console.log("START CALL LOCATION API SERVER(getLocationLatestStatus).");

        // call Location API Server
        const client = createTRPCClient<AppRouter>({
            links: [
                httpBatchLink({
                    url: `http://localhost:${process.env.LOCATION_EXPRESS_PORT}/trpc`,
                    async headers() {
                        return {
                            'authorization': authHeader,
                            'x-client-id': process.env.AUTH_GOOGLE_ID,
                        };
                    },
                }),
            ],
        });

        const location = await client.getLocationLatestStatus.query();

        // Locationサーバーからのレスポンスをそのまま返す
        console.log(`Response from getLocationLatestStatus: ${JSON.stringify(location)}`);
        return new Response(JSON.stringify(location), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('API Request Error:', error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};