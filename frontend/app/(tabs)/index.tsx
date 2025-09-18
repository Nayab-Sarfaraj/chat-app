import HomeHeader from "@/components/HomeHeader";
import Users from "@/components/Users";
import useSocket from "@/lib/socket";
import { useUserStore } from "@/store/user";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import GreetingScreen from "@/components/GreetingScreen"
import { UserFromBackend } from "@/types/user";

export default function Index() {

  
  const {fetchUsers,users,token} =useUserStore()
  const [activeUsers,setActiveUsers]=useState<string[]>([])
  const socket=useSocket()
  const navigateToChat=(user:UserFromBackend)=>{
    router.push({pathname:"/chat",params:user})
  }

  useEffect(()=>{
    fetchUsers()
  },[])
  useEffect(()=>{
    if(socket){
      socket.on("get-online-user",(data)=>{
        setActiveUsers(data)
      })
    }
  
    
  },[socket])
 


  return (
    <View
      style={styles.container}
    >
{
  !token?(
    <GreetingScreen />
  ):(<>
<HomeHeader />
     <Users activeUsers={activeUsers} users={users} navigateToChat={navigateToChat} />
  </>)
}
    </View>
  );
}

const styles=StyleSheet.create({
  container:{
 flex: 1,
        alignItems: "center",
        paddingHorizontal:20,
        backgroundColor:"white"
  },
 
           
})