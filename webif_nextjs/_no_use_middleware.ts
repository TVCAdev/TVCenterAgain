// export { auth as middleware } from "@/auth"
import { NextResponse } from 'next/server'

import { auth } from "@/auth"

export default auth((req) => {
    // /api/authを除外
    if (req.nextUrl.pathname.startsWith('/api/auth')) {
        return NextResponse.next();
    }

    console.log(`URL:${req.nextUrl.pathname}`);

    if (req.auth && req.auth.access_token) {
        console.log("middleware do adding authorization jobs.");

        // add authorization header
        const requestHeaders = new Headers(req.headers)
        requestHeaders.set('Authorization', `Bearer ${req.auth.access_token}`);

        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });
    }
    else {

        return new NextResponse(
            JSON.stringify({ error: 'Unauthorized' }),
            {
                status: 401,
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        )
    }
})

// Optionally, don't invoke Middleware on some paths
export const config = {
    matcher: [
        // すべての/apiパスにマッチ
        '/api/:path*',
    ]
}
