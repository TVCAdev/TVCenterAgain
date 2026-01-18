import { CreateExpressContextOptions } from '@trpc/server/adapters/express';
/**
 * MIDDLEWARE FOR OAUTH AUTHORIZATION
 */
export declare const createContext: (opts: CreateExpressContextOptions) => Promise<{
    head_auth: string | undefined;
    head_xclientid: string | undefined;
}>;
export type Context = Awaited<ReturnType<typeof createContext>>;
export declare const appRouter: import("@trpc/server/dist/unstable-core-do-not-import").BuiltRouter<{
    ctx: {
        head_auth: string | undefined;
        head_xclientid: string | undefined;
    };
    meta: object;
    errorShape: import("@trpc/server/dist/unstable-core-do-not-import").DefaultErrorShape;
    transformer: false;
}, import("@trpc/server/dist/unstable-core-do-not-import").DecorateCreateRouterOptions<{
    getLocationLatestStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: number;
            date: Date;
            latitude: string;
            longitude: string;
        } | null;
    }>;
    sendLocationRequest: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: boolean;
    }>;
}>>;
export type AppRouter = typeof appRouter;
