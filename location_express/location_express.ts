import express from 'express';
import { PrismaClient, LocationToken } from "shared-prisma";
import { authOAuth } from "shared-commons";
import { initTRPC, TRPCError } from '@trpc/server';
import { CreateExpressContextOptions, createExpressMiddleware } from '@trpc/server/adapters/express';
// import { initializeApp, messaging } from 'firebase-admin';
import * as admin from 'firebase-admin';
import { cert } from 'firebase-admin/app';

const prisma = new PrismaClient();
const app = express();

/*
 * Initialize Firebase
 */
admin.initializeApp({
    credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n')
    })
});

/**
 * FUNCTION FOR CHECKING WHERE_ARE_YOU URL TOKEN AUTHENTICATION
 */
const check_where_are_you_loc_token = function (req: express.Request, res: express.Response, next: express.NextFunction) {
    console.log('check_where_are_you_loc_token(middleware) was called...');
    let loc_token = req.header('Authorization');
    if (loc_token == process.env.WHERE_ARE_YOU_LOC_TOKEN) {
        next();
    } else {
        console.log(`check_where_are_you_loc_token(middleware): Authorization(${loc_token}) header was incorrect...`);
        res.status(401).json({ error: 'Location token Unauthorized' });
    }
};

/**
 * MIDDLEWARE FOR OAUTH AUTHORIZATION
 */
export const createContext = async (opts: CreateExpressContextOptions) => {
    const head_auth = opts.req.header('authorization');
    const head_xclientid = opts.req.header('x-client-id');

    return {
        head_auth,
        head_xclientid,
    };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

// tRPCの初期化
const t = initTRPC.context<Context>().create();
const router = t.router;
const protectedProcedure = t.procedure.use(async (opts) => {
    if (!opts.ctx.head_auth || !opts.ctx.head_xclientid) {
        throw new TRPCError({
            message: 'Unauthenticated',
            code: 'UNAUTHORIZED',
        });
    }

    // access_tokenで認可の確認
    let ret = await authOAuth(opts.ctx.head_auth, opts.ctx.head_xclientid);
    if (ret != 'success') {
        throw new TRPCError({
            message: 'Unauthenticated',
            code: 'UNAUTHORIZED',
        });
    }

    return opts.next();
});

// tRPCルーターの定義
export const appRouter = router({
    getLocationLatestStatus: protectedProcedure.query(async () => {
        console.log('Location LatestStatus was called via tRPC...');

        try {
            // get location from DB
            const latestLocation = await prisma.locationHistory.findFirst({
                orderBy: {
                    date: 'desc'
                }
            });
            console.log('getting location was success.');
            return latestLocation;
        } catch (error) {
            console.log('getting location was fail...', error);
            throw new Error('Failed to retrieve latest location.');
        }
    }),

    sendLocationRequest: protectedProcedure.mutation(async () => {
        console.log('Send Location Request was called via tRPC...');

        let locationToken: LocationToken | null = null;
        try {
            // get location token from DB
            locationToken = await prisma.locationToken.findFirst();
            console.log('getting location token was success.');
        } catch (error) {
            console.log('getting location token was fail...', error);
            throw new Error('Failed to retrieve location token.');
        }

        if (locationToken && locationToken.locToken) {
            const message = {
                data: {
                    action: 'GET_LOCATION'
                },
                token: locationToken.locToken
            };

            try {
                const response = await admin.messaging().send(message);
                // Response is a message ID string.
                console.log('Successfully sent message:', response);
            } catch (error) {
                console.log('Error sending message:', error);
                throw new Error(`Error sending message:${error}`);
            }
        }
        else {
            console.log('location token was null...');
            throw new Error('retrieved location token was null.');
        }

        // エラーが発生せずに送信が成功
        return true;
    }),
});

// tRPCミドルウェアを設定
app.use('/trpc', createExpressMiddleware({
    router: appRouter,
    createContext,
}));


/*
 * function is called when father's smartphone sended token.
 */
app.post(
    '/regist/Token',
    express.json(),
    check_where_are_you_loc_token,
    async (req: express.Request, res: express.Response) => {
        console.log('register token was called...');

        if (req.body && req.body.token != null) {
            try {
                // register token to DB
                const updatedLocToken = await prisma.locationToken.update({
                    where: { id: 1 },
                    data: {
                        date: new Date(),
                        locToken: req.body.token,
                    }
                });

                console.log('registering token was success.');
                console.log(updatedLocToken);
            } catch (error) {
                console.log('registering token was failed.:', error);
            }
        } else {
            console.log('token was not set...');
        }
        res.status(200).end();
    },
);

/*
 * function is called when father's smartphone sended location information.
 */
app.post(
    '/regist/Location',
    express.json(),
    check_where_are_you_loc_token,
    async (req: express.Request, res: express.Response) => {
        console.log('register location was called...');

        if (req.body && req.body.latitude && req.body.longitude) {
            try {
                // register location to DB
                const createdLocHistory = await prisma.locationHistory.create({
                    data: {
                        date: new Date(),
                        latitude: req.body.latitude,
                        longitude: req.body.longitude,
                    }
                });
                console.log('registering location was success.');
                console.log(createdLocHistory);
            } catch (error) {
                console.log('registering location was failed.:', error);
            }
        } else {
            console.log('location was not set...');
        }
        res.status(200).end();
    },
);

// サーバーの起動
const PORT = process.env.LOCATION_EXPRESS_PORT || 30003;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export type AppRouter = typeof appRouter;
