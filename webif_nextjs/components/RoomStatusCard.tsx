// "use client";

import { auth } from "@/auth"
import { RoomMaster, RoomInOut } from "shared-prisma";

import {
  Card,
  // CardContent,
  // CardDescription,
  // CardFooter,
  // CardHeader,
  // CardTitle,
} from "@/components/ui/card"
import { Badge } from "lucide-react";

type LatestRoomInOut = RoomMaster & {
  RoomInOuts: RoomInOut[];
};

// const RoomStatusCard: React.FC<RoomStatusCardProps> = ({ rooms }) => {
const RoomStatusCard: React.FC = async () => {
  // call route handler AllRooms/LatestStatuses with fetch
  try {
    // get access_token
    const session = await auth()
    if (!session || !session.access_token) {
      console.log("session or session.access_token is null");
      throw new Error("Error: session or session.access_token is null");
    }

    const routeHandlerUrl = `http://localhost:${process.env.WEBIF_NEXTJS_PORT}/api/inout/AllRooms/LatestStatuses`;
    const routeHandlerOptions = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      }
    };

    console.log("START FETCH TO ROUTE HANDLER(/api/inout/AllRooms/LatestStatuses).");
    const response = await fetch(routeHandlerUrl, routeHandlerOptions);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Error ${response.status}: ${errorData?.error || 'Unknown error'}`);
    }

    console.log("THIS IS RESPONSE.");
    const rooms: LatestRoomInOut[] = await response.json();

    return (
      <div>
        <Card className="p-4">
          <h2 className="text-xl font-bold mb-4">部屋の在室状況</h2>
          {rooms.map((room, index) => {
            // 最新の inout 情報を取得（配列が空の場合は undefined）
            const latestInOut = room.RoomInOuts[0];

            return (
              <div key={index} className="flex justify-between mb-2">
                <span>{room.roomName}</span>
                {latestInOut ? (
                  <>
                    <Badge color={latestInOut.flagInOut ? 'red' : 'green'} />
                    {latestInOut.flagInOut ? '在室中' : '空室'}
                  </>
                ) : (
                  <Badge color="gray" />
                )}
              </div>
            );
          })}
        </Card>
      </div>
    );
  }
  catch (error) {
    console.error("Error fetching data:", error);
    return (
      <div>
        <Card className="p-4">
          <h2 className="text-xl font-bold mb-4">部屋の在室状況</h2>
          <div className="flex justify-between mb-2">
            <span>データ取得に失敗</span>
            <Badge color="gray">データ取得に失敗</Badge>
          </div>
        </Card>
      </div>
    );
  }
};

export default RoomStatusCard;
