"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = exports.createContext = void 0;
const express_1 = __importDefault(require("express"));
const shared_prisma_1 = require("shared-prisma");
const shared_commons_1 = require("shared-commons");
const server_1 = require("@trpc/server");
const express_2 = require("@trpc/server/adapters/express");
// import { initializeApp, messaging } from 'firebase-admin';
const admin = __importStar(require("firebase-admin"));
const app_1 = require("firebase-admin/app");
const prisma = new shared_prisma_1.PrismaClient();
const app = (0, express_1.default)();
/*
 * Initialize Firebase
 */
admin.initializeApp({
    credential: (0, app_1.cert)({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: ((_a = process.env.FIREBASE_PRIVATE_KEY) !== null && _a !== void 0 ? _a : '').replace(/\\n/g, '\n')
    })
});
/**
 * FUNCTION FOR CHECKING WHERE_ARE_YOU URL TOKEN AUTHENTICATION
 */
const check_where_are_you_loc_token = function (req, res, next) {
    console.log('check_where_are_you_loc_token(middleware) was called...');
    let loc_token = req.header('Authorization');
    if (loc_token == process.env.WHERE_ARE_YOU_LOC_TOKEN) {
        next();
    }
    else {
        console.log(`check_where_are_you_loc_token(middleware): Authorization(${loc_token}) header was incorrect...`);
        res.status(401).json({ error: 'Location token Unauthorized' });
    }
};
/**
 * MIDDLEWARE FOR OAUTH AUTHORIZATION
 */
const createContext = (opts) => __awaiter(void 0, void 0, void 0, function* () {
    const head_auth = opts.req.header('authorization');
    const head_xclientid = opts.req.header('x-client-id');
    return {
        head_auth,
        head_xclientid,
    };
});
exports.createContext = createContext;
// tRPCの初期化
const t = server_1.initTRPC.context().create();
const router = t.router;
const protectedProcedure = t.procedure.use((opts) => __awaiter(void 0, void 0, void 0, function* () {
    if (!opts.ctx.head_auth || !opts.ctx.head_xclientid) {
        throw new server_1.TRPCError({
            message: 'Unauthenticated',
            code: 'UNAUTHORIZED',
        });
    }
    // access_tokenで認可の確認
    let ret = yield (0, shared_commons_1.authOAuth)(opts.ctx.head_auth, opts.ctx.head_xclientid);
    if (ret != 'success') {
        throw new server_1.TRPCError({
            message: 'Unauthenticated',
            code: 'UNAUTHORIZED',
        });
    }
    return opts.next();
}));
// tRPCルーターの定義
exports.appRouter = router({
    getLocationLatestStatus: protectedProcedure.query(() => __awaiter(void 0, void 0, void 0, function* () {
        console.log('Location LatestStatus was called via tRPC...');
        try {
            // get location from DB
            const latestLocation = yield prisma.locationHistory.findFirst({
                orderBy: {
                    date: 'desc'
                }
            });
            console.log('getting location was success.');
            return latestLocation;
        }
        catch (error) {
            console.log('getting location was fail...', error);
            throw new Error('Failed to retrieve latest location.');
        }
    })),
    sendLocationRequest: protectedProcedure.mutation(() => __awaiter(void 0, void 0, void 0, function* () {
        console.log('Send Location Request was called via tRPC...');
        let locationToken = null;
        try {
            // get location token from DB
            locationToken = yield prisma.locationToken.findFirst();
            console.log('getting location token was success.');
        }
        catch (error) {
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
                const response = yield admin.messaging().send(message);
                // Response is a message ID string.
                console.log('Successfully sent message:', response);
            }
            catch (error) {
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
    })),
});
// tRPCミドルウェアを設定
app.use('/trpc', (0, express_2.createExpressMiddleware)({
    router: exports.appRouter,
    createContext: exports.createContext,
}));
/*
 * function is called when father's smartphone sended token.
 */
app.post('/regist/Token', express_1.default.json(), check_where_are_you_loc_token, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('register token was called...');
    if (req.body && req.body.token != null) {
        try {
            // register token to DB
            const updatedLocToken = yield prisma.locationToken.update({
                where: { id: 1 },
                data: {
                    date: new Date(),
                    locToken: req.body.token,
                }
            });
            console.log('registering token was success.');
            console.log(updatedLocToken);
        }
        catch (error) {
            console.log('registering token was failed.:', error);
        }
    }
    else {
        console.log('token was not set...');
    }
    res.status(200).end();
}));
/*
 * function is called when father's smartphone sended location information.
 */
app.post('/regist/Location', express_1.default.json(), check_where_are_you_loc_token, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('register location was called...');
    if (req.body && req.body.latitude && req.body.longitude) {
        try {
            // register location to DB
            const createdLocHistory = yield prisma.locationHistory.create({
                data: {
                    date: new Date(),
                    latitude: req.body.latitude,
                    longitude: req.body.longitude,
                }
            });
            console.log('registering location was success.');
            console.log(createdLocHistory);
        }
        catch (error) {
            console.log('registering location was failed.:', error);
        }
    }
    else {
        console.log('location was not set...');
    }
    res.status(200).end();
}));
// サーバーの起動
const PORT = process.env.LOCATION_EXPRESS_PORT || 30003;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
