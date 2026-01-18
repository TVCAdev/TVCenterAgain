// 'use client';

import { auth, signIn } from "@/auth"
import { Button } from "@/components/ui/button";

export async function AuthGuard({ children }: { children: React.ReactNode }) {
    const session = await auth();

    if (!session) {
        // 未認証の場合
        return (
            <div>
                <p>未認証のため、認証してください。</p>
                <form
                    action={async () => {
                        "use server";
                        await signIn("google");
                    }}
                >
                    <Button type="submit">Sign In with Google</Button>
                </form>
            </div>
        );
    }

    // 認証済みの場合のみコンテンツを表示
    return <>{children}</>;

}