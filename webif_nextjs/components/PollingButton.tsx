"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { startRequestAction, pollStatusAction } from "@/app/actions/pollingActions";

export default function PollingButton() {
    const [status, setStatus] = useState("idle");
    const [result, setResult] = useState<unknown>(null);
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

            {result !== null && <p>結果: {JSON.stringify(result)}</p>}
            {status === "error" && <p className="text-red-500">エラーが発生しました</p>}
        </div>
    );
}
