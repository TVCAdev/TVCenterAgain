// import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { headers } from 'next/headers'
import { hc } from 'shared-hono'
import type { getAllRoomsLatestStatusesType } from 'inout_hono/src/inout_hono'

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
        console.log("START CALL HONO API SERVER(getAllRoomsLatestStatuses).");
        // console.log(`access_token is ${authHeader}`);

        // call hono with Authorization header
        const client = hc<getAllRoomsLatestStatusesType>(`http://localhost:${process.env.INOUT_HONO_PORT}/`);
        const honoResponse = await client.AllRooms.LatestStatuses.$get(
            {
                header: {
                    'authorization': authHeader,
                    'x-client-id': process.env.AUTH_GOOGLE_ID,
                },
            }
        );

        // Honoサーバーからのレスポンスをそのまま返す
        const data = await honoResponse.json();
        console.log(`Response from AllRooms.LatestStatuses: ${JSON.stringify(data)}`);
        return new Response(JSON.stringify(data), {
            status: honoResponse.status,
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