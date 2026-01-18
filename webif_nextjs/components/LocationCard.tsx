import { auth } from "@/auth"
import { LocationHistory } from "shared-prisma";
import GoogleMap from "@/components/GoogleMap";
import PollingButton from "./PollingButton";

import {
  Card,
  // CardContent,
  // CardDescription,
  // CardFooter,
  // CardHeader,
  // CardTitle,
} from "@/components/ui/card"

const LocationCard: React.FC = async () => {
  // call route handler /get/Location with fetch
  try {
    // get access_token
    const session = await auth()
    if (!session || !session.access_token) {
      console.log("session or session.access_token is null");
      throw new Error("Error: session or session.access_token is null");
    }

    const routeHandlerUrl = `http://localhost:${process.env.WEBIF_NEXTJS_PORT}/api/loc/Location/LatestStatus/`;
    const routeHandlerOptions = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      }
    };

    console.log("START FETCH TO ROUTE HANDLER(/api/loc/Location/LatestStatus/).");
    const response = await fetch(routeHandlerUrl, routeHandlerOptions);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Error ${response.status}: ${errorData?.error || 'Unknown error'}`);
    }

    console.log("THIS IS RESPONSE.");
    const location: LocationHistory = await response.json();

    const lat = Number(location.latitude);
    const lng = Number(location.longitude);
    const uptime = location.date;

    if (!lat || !lng) {
      throw new Error("Error: latitude or longitude is Not a Number.");
    }

    if (!uptime) {
      throw new Error("Error: Update time is invalid.");
    }

    return (
      <div>
        <Card className="p-4">
          <h2 className="text-xl font-bold mb-4">パパの現在地</h2>
          <GoogleMap lat={lat} lng={lng} />
          <div className="flex justify-between mb-2">
            <span>更新日時 : {uptime.toLocaleString()}</span>
            <PollingButton />
          </div>
        </Card>
      </div>
    );
  }
  catch (error) {
    console.error("Error fetching data:", error);
    return (
      <div>
        <Card className="p-4">
          <h2 className="text-xl font-bold mb-4">パパの現在地</h2>
          <div className="flex justify-between mb-2">
            <span>データ取得に失敗</span>
          </div>
        </Card>
      </div>
    );
  }
};

export default LocationCard;
