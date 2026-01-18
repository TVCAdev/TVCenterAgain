import { serve, Hono, zValidator } from "shared-hono";
import { PrismaClient } from "shared-prisma";
import { z } from 'zod';
import { authOAuth } from "shared-commons";
// middleware for authorization
const authMiddleware = async (c, next) => {
    // access_tokenで認可の確認
    let ret = await authOAuth(c.req.header('authorization'), c.req.header('x-client-id'));
    if (ret != 'success') {
        return c.json({ error: ret }, 401);
    }
    // 認証情報が存在する場合、次のミドルウェアまたはハンドラーを実行
    await next();
};
const app = new Hono();
app.use(authMiddleware);
const prisma = new PrismaClient();
const getAllroomsLatestStatusesRoute = app.get('/AllRooms/LatestStatuses', zValidator('header', z.object({
    'authorization': z.string(),
    'x-client-id': z.string(),
})), async (c) => {
    console.log("Start /AllRooms/LatestStatuses...");
    // // access_tokenで認可の確認
    // let ret = await authOAuth(c.req.header('authorization'), c.req.header('x-client-id'));
    // if (ret != 'success') {
    //   return c.json({ error: ret }, 401);
    // }
    // RoomMasterテーブルからそれぞれの部屋の最新のRoomInOutレコードを取得
    const room = await prisma.roomMaster.findMany({
        include: {
            RoomInOuts: {
                orderBy: { date: 'desc' },
                take: 1,
            },
        },
    });
    if (!room || room.length === 0) {
        return c.json({ error: `All Room no records available` }, 404);
    }
    const abc = c.json(room);
    return c.json(room);
});
const getOneRoomLatestStatusRoute = app.get('/:roomname/LatestStatus', async (c) => {
    const roomname = c.req.param('roomname');
    console.log(`roomname: ${roomname}`);
    // RoomMasterテーブルから部屋名に基づいて最新のRoomInOutレコードを取得
    const room = await prisma.roomMaster.findUnique({
        where: { roomName: roomname },
        select: {
            RoomInOuts: {
                orderBy: { date: 'desc' },
                take: 1,
            },
        },
    });
    if (!room || room.RoomInOuts.length === 0) {
        return c.json({ error: `Room "${roomname}" not found or no records available` }, 404);
    }
    return c.json(room.RoomInOuts[0]);
});
const port = Number(process.env.INOUT_HONO_PORT) || 30010;
console.log(`Inout Hono Server is running on http://localhost:${port}`);
serve({
    fetch: app.fetch,
    port
});
