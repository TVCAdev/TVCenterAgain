import { auth } from "@/auth";
import { NextRequest } from "next/server";

import type { getOneRoomLatestStatusType } from 'inout_hono/src/inout_hono'
import { hc } from 'shared-hono'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ roomname_next: string }> },
) {
    // セッションを取得
    const session = await auth();

    // 認証されていない場合は401エラー
    if (!session || !session.user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        // get roomname from path parameter
        const { roomname_next } = await params;

        // call hono with path parameter
        const client = hc<getOneRoomLatestStatusType>(`http://localhost:${process.env.INOUT_HONO_PORT}/`);
        const honoResponse = await client[':roomname'].LatestStatus.$get({ param: { roomname: roomname_next } });

        // show res
        console.log("honoResponse is ");
        console.log(honoResponse);

        // Honoサーバーからのレスポンスをそのまま返す
        const data = await honoResponse.json();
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
}