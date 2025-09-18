import { useUserStore } from "@/store/user";
import { io } from "socket.io-client";
const useSocket=()=>{
    const {user,fetchUserAndSession}=useUserStore()
  
    

    const socket=io("http://10.55.199.45:8080",{      transports: ["websocket"], 
        query:{
            id:user?.id
        }})
return socket
}
// const socket=io("http://10.55.199.45:8080",{      transports: ["websocket"], // force websocket for RN
// })
export default useSocket