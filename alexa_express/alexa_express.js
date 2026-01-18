"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ask_sdk_core_1 = require("ask-sdk-core");
const ask_sdk_express_adapter_1 = require("ask-sdk-express-adapter");
const shared_prisma_1 = require("shared-prisma");
const prisma = new shared_prisma_1.PrismaClient();
// AlexaEnterLeaveIntentHandler
const AlexaEnterLeaveIntentHandler = {
    canHandle(handlerInput) {
        return (0, ask_sdk_core_1.getRequestType)(handlerInput.requestEnvelope) === 'IntentRequest'
            && (0, ask_sdk_core_1.getIntentName)(handlerInput.requestEnvelope) === 'AlexaEnterLeaveIntent';
    },
    handle(handlerInput) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log("AlexaEnterLeaveIntentHandler was called...");
            const inputRoomName = (0, ask_sdk_core_1.getSlotValue)(handlerInput.requestEnvelope, 'room');
            const inputActionName = (0, ask_sdk_core_1.getSlotValue)(handlerInput.requestEnvelope, 'action');
            console.log("room: " + inputRoomName + " action: " + inputActionName);
            // 部屋名を部屋番号に変換
            const room = yield prisma.roomMaster.findUnique({
                where: { roomName: inputRoomName }
            });
            if (!room) {
                throw new Error(`Room with name ${inputRoomName} does not exist`);
            }
            // ルームの状態更新処理（PostgreSQL等での処理をここに追加）
            let flagInOut = 1;
            if (inputActionName === '入室') {
                flagInOut = 0;
            }
            else if (inputActionName === '退室') {
                flagInOut = 1;
            }
            else {
                throw new Error(`inputActionName ${inputActionName} was neither 入室 nor 退室.`);
            }
            // 状態更新の処理
            console.log(`Room ${inputRoomName} is now set to ${inputActionName}`);
            // ログの保存処理（PostgreSQLに保存する場合はここに追加）
            console.log(`Log saved: Room ${inputRoomName}, Action: ${inputActionName}, Date: ${new Date().toISOString()}`);
            try {
                // RoomInOut テーブルに新しいレコードを追加
                const newRoomInOut = yield prisma.roomInOut.create({
                    data: {
                        date: new Date(), // 日付は ISO 8601 形式の文字列を受け取ってDate型に変換
                        roomMasterId: room.id, // RoomMasterの通し番号
                        flagInOut: flagInOut, // IN=0, OUT=1 のフラグ
                    },
                });
                return handlerInput.responseBuilder
                    .getResponse();
            }
            catch (error) {
                console.error("Error creating RoomInOut record:", error);
                return handlerInput.responseBuilder
                    .speak('パパにエラーが発生したと伝えて頂戴。')
                    .getResponse();
            }
        });
    }
};
// Alexaスキルのビルダーを作成
const skill = ask_sdk_core_1.SkillBuilders.custom()
    .addRequestHandlers(AlexaEnterLeaveIntentHandler)
    .withSkillId(process.env.ALEXA_ENTERLEAVE_SKILL_ID || '') // スキルIDを設定
    .create();
// ask-sdk-express-adapterを使ってExpressとAlexaのスキルを統合
const adapter = new ask_sdk_express_adapter_1.ExpressAdapter(skill, true, true); // スキルのログとエラー出力を有効化
// Expressサーバーの設定
const app = (0, express_1.default)();
// Alexaからのリクエストを受け取るエンドポイント
app.post('/enterleave', adapter.getRequestHandlers());
// サーバーの起動
const PORT = process.env.ALEXA_EXPRESS_PORT || 30001;
app.listen(PORT, () => {
    console.log(`ALEXA Express Server is running on port ${PORT}`);
});
