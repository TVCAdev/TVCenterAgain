import express from 'express';
import { SkillBuilders, getRequestType, getIntentName, getSlotValue, HandlerInput } from 'ask-sdk-core';
import { ExpressAdapter } from 'ask-sdk-express-adapter';
import { Response as AlexaResponse } from 'ask-sdk-model';
import { PrismaClient } from "shared-prisma";

const prisma = new PrismaClient();

// AlexaEnterLeaveIntentHandler
const AlexaEnterLeaveIntentHandler = {
    canHandle(handlerInput: HandlerInput): boolean {
        return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && getIntentName(handlerInput.requestEnvelope) === 'AlexaEnterLeaveIntent';
    },
    async handle(handlerInput: HandlerInput): Promise<AlexaResponse> {
        console.log("AlexaEnterLeaveIntentHandler was called...");

        const inputRoomName = getSlotValue(handlerInput.requestEnvelope, 'room');
        const inputActionName = getSlotValue(handlerInput.requestEnvelope, 'action');
        console.log("room: " + inputRoomName + " action: " + inputActionName);

        // 部屋名を部屋番号に変換
        const room = await prisma.roomMaster.findUnique({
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
            const newRoomInOut = await prisma.roomInOut.create({
                data: {
                    date: new Date(), // 日付は ISO 8601 形式の文字列を受け取ってDate型に変換
                    roomMasterId: room.id, // RoomMasterの通し番号
                    flagInOut: flagInOut, // IN=0, OUT=1 のフラグ
                },
            });

            return handlerInput.responseBuilder
                .getResponse();
        } catch (error) {
            console.error("Error creating RoomInOut record:", error);

            return handlerInput.responseBuilder
                .speak('パパにエラーが発生したと伝えて頂戴。')
                .getResponse();
        }
    }
};

// Alexaスキルのビルダーを作成
const skill = SkillBuilders.custom()
    .addRequestHandlers(AlexaEnterLeaveIntentHandler)
    .withSkillId(process.env.ALEXA_ENTERLEAVE_SKILL_ID || '') // スキルIDを設定
    .create();

// ask-sdk-express-adapterを使ってExpressとAlexaのスキルを統合
const adapter = new ExpressAdapter(skill, true, true); // スキルのログとエラー出力を有効化

// Expressサーバーの設定
const app = express();

// Alexaからのリクエストを受け取るエンドポイント
app.post('/enterleave', adapter.getRequestHandlers());

// サーバーの起動
const PORT = process.env.ALEXA_EXPRESS_PORT || 30001;
app.listen(PORT, () => {
    console.log(`ALEXA Express Server is running on port ${PORT}`);
});
