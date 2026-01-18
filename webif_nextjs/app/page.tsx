import LocationCard from "@/components/LocationCard";
import RoomStatusCard from "@/components/RoomStatusCard";

export default function Dashboard() {
  // const rooms = [
  //   { roomName: 'Room 1', isOccupied: true },
  //   { roomName: 'Room 2', isOccupied: false },
  //   { roomName: 'Room 3', isOccupied: true },
  //   { roomName: 'Room 4', isOccupied: false },
  // ];

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">ダッシュボード</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {/* 部屋の在室状況を表示するカード */}
        <RoomStatusCard />
        <LocationCard />
        {/* 空のカードを3つ配置 */}
        {/* {[...Array(3)].map((_, index) => (
          <Card key={index} className="p-4">
            <h2 className="text-center text-gray-400">空のカード</h2>
          </Card>
        ))} */}
      </div>
    </div>


    // <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
    //   <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
    //   </main>
    // </div>
  );
}
