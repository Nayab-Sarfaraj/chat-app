import { useUserStore } from "@/store/user";
import { io } from "socket.io-client";
const useSocket=()=>{
    const {user,fetchUserAndSession}=useUserStore()



    const socket=io(process.env.EXPO_PUBLIC_SOCKET_URL ?? "http://localhost:8080",{      transports: ["websocket"],
        query:{
            id:user?.id
        }})
return socket
}
export default useSocket
