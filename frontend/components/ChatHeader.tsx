import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import useSocket from '@/lib/socket'

const ChatHeader = ({receiver}) => {
  const [isOnline,setIsOnline]=useState(false)
const socket=useSocket()
  useEffect(()=>{
     socket.on("get-online-user",(data:string[])=>{
      setIsOnline(data.includes(String(receiver.supabaseId)))
      })
  },[socket])
  return (
  <View style={styles.container}>

        <TouchableOpacity onPress={()=>router.replace("/")}>
            <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>
        <Image source={{uri:receiver.avatar || "https://images.pexels.com/photos/3777622/pexels-photo-3777622.jpeg?cs=srgb&dl=pexels-holfotos-3777622.jpg&fm=jpg&_gl=1*1ek56a3*_ga*OTk1NzI5NTg0LjE3NTc5NTcyNzY.*_ga_8JE65Q40S6*czE3NTc5NTcyNzUkbzEkZzEkdDE3NTc5NTczOTIkajIwJGwwJGgw"}} style={styles.imageStyle} />
       
          <Text style={styles.chatTitle}>{receiver?.name}</Text>
          <View style={[styles.statusStyle,isOnline?styles.activeColor:styles.inActiveColor]}></View>
          </View>
  )
}

export default ChatHeader

const styles = StyleSheet.create({
    container:{flexDirection:"row",alignItems:"center",marginBottom:18},
    chatTitle: {
    fontSize: 18,
    fontWeight: "600",
    
  },
imageStyle:{width:40,height:40,borderRadius:20,marginHorizontal:10},
statusStyle:{width:10,height:10,borderRadius:5,marginLeft:10},activeColor:{
  backgroundColor:"green"
},
inActiveColor:{
  backgroundColor:"grey"
},
})