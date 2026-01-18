"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { auth } from "@/auth"

// use in server action
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from 'location_express/location_express';

async function startRequestAction() {
    "use server";
    // call route handler /get/Location with fetch
    // get access_token
    const session = await auth()
    if (!session || !session.access_token) {
        console.log("session or session.access_token is null");
        throw new Error("Error: session or session.access_token is null");
    }

    // 環境変数AUTH_GOOGLE_IDがセットされていなければエラー
    if (!process.env.AUTH_GOOGLE_ID) {
        console.log("Environment AUTH_GOOGLE_ID is not set.");
        throw new Error("Environment AUTH_GOOGLE_ID is not set.");
    }

    try {
        console.log("START CALL LOCATION API SERVER(sendLocationRequest).");

        // call Location API Server
        const client = createTRPCClient<AppRouter>({
            links: [
                httpBatchLink({
                    url: `http://localhost:${process.env.LOCATION_EXPRESS_PORT}/trpc`,
                    async headers() {
                        return {
                            'authorization': `Bearer ${session.access_token}`,
                            'x-client-id': process.env.AUTH_GOOGLE_ID,
                        };
                    },
                }),
            ],
        });

        const status = await client.sendLocationRequest.mutate();

        // Locationサーバーからのレスポンスをそのまま返す
        console.log(`Response from sendLocationRequest: ${JSON.stringify(status)}`);
        return new Response(JSON.stringify(status), {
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
}

async function pollStatusAction() {
    "use server";

    // const response = await fetch("https://api.example.com/status");
    // if (!response.ok) throw new Error("Polling failed");

    // return response.json();

    // call route handler /get/Location with fetch
    // get access_token
    const session = await auth()
    if (!session || !session.access_token) {
        console.log("session or session.access_token is null");
        throw new Error("Error: session or session.access_token is null");
    }

    // 環境変数AUTH_GOOGLE_IDがセットされていなければエラー
    if (!process.env.AUTH_GOOGLE_ID) {
        console.log("Environment AUTH_GOOGLE_ID is not set.");
        throw new Error("Environment AUTH_GOOGLE_ID is not set.");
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
                            'authorization': `Bearer ${session.access_token}`,
                            'x-client-id': process.env.AUTH_GOOGLE_ID,
                        };
                    },
                }),
            ],
        });

        const location = await client.getLocationLatestStatus.query();
        // location.dateの日付が現在時刻との差が30秒以内であれば、結果を返す
        if (location != null && location.date != null) {
            const date = new Date(location.date);
            const now = new Date();
            const diff = now.getTime() - date.getTime();
            if (diff < 30 * 1000) {
                return new Response(JSON.stringify({ ok: true, result: location }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }



        // Locationサーバーからのレスポンスをそのまま返す
        console.log(`Response from sendLocationRequest: ${JSON.stringify(location)}`);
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
}

export default function PollingButton() {
    const [status, setStatus] = useState("idle");
    const [result, setResult] = useState<string | null>(null);
    const [polling, setPolling] = useState(false);
    const [isPending, startTransition] = useTransition();

    const startRequest = () => {
        startTransition(async () => {
            try {
                await startRequestAction();
                setStatus("polling");
                setPolling(true);

                // ポーリング処理
                while (polling) {
                    const data = await pollStatusAction();
                    if (data.ok) {
                        setResult(data.result);
                        setStatus("completed");
                        setPolling(false);
                        break;
                    }
                    await new Promise((resolve) => setTimeout(resolve, 2000)); // 2秒待機
                }
            } catch (error) {
                console.error(error);
                setStatus("error");
                setPolling(false);
            }
        });
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <Button onClick={startRequest} disabled={isPending || polling}>
                {isPending ? "リクエスト送信中..." : polling ? "ポーリング中..." : "更新"}
            </Button>

            {result && <p>結果: {result}</p>}
            {status === "error" && <p className="text-red-500">エラーが発生しました</p>}
        </div>
    );
}
