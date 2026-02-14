"use server";

import { auth } from "@/auth"
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from 'location_express/location_express';

export async function startRequestAction() {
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
        return status;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

export async function pollStatusAction(): Promise<{ ok: boolean; result?: unknown }> {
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
                return { ok: true, result: location };
            }
        }

        // Locationサーバーからのレスポンスをそのまま返す
        console.log(`Response from getLocationLatestStatus: ${JSON.stringify(location)}`);
        return { ok: false, result: location };
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}
