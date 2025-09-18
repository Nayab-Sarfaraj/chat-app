import ChatHeader from "@/components/ChatHeader";
import Message from "@/components/Message";
import useSocket from "@/lib/socket";
import { useMessageStore } from "@/store/message";
import { useUserStore } from "@/store/user";
import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from "expo-router/build/hooks";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

interface IMessage{
  _id:string
  senderId:string
  message:string
  recieverId:string
  createdAt:string | Date
}

const ChatScreen = () => {

  const [message,setMessage]=useState<string>("")
  const receiver=useLocalSearchParams() 
  const sender=useUserStore(state=>state.user)
  const socket =useSocket()
  const {fetchConversation,sendMessage,messages,setMessages}=useMessageStore()
  const flatListRef = useRef<FlatList<IMessage>>(null);

  
  
useEffect(()=>{
  fetchConversation(receiver.supabaseId)
},[receiver])
useEffect(() => {
  const handleNewMessage = (data: IMessage) => {
    console.log("listening")
    setMessages(data)

  };
  socket.on("newMessage", handleNewMessage);
  
  return () => {
    socket.off("newMessage", handleNewMessage);
  };
}, [socket, setMessages]);

useEffect(() => {
  if (messages.length > 0) {
    flatListRef.current?.scrollToEnd({ animated: true });
  }
}, [messages]);


  const handleSendMessage=async()=>{
    
    socket.emit("message",{sender:sender?.id,text:message,time:new Date()})
   
    setMessage("")
    await sendMessage(receiver.supabaseId,message)
  }

  
if(!sender)return <ActivityIndicator size={"large"} />
  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <View style={styles.chatArea}>
          <ChatHeader receiver={receiver} />
          <FlatList
          ref={flatListRef}
            data={messages}
            renderItem={({item})=><Message item={item} sender={sender}  />}
            keyExtractor={(item) => String(item._id)}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}

          />
          <View></View>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} placeholder="Type a message..." value={message} onChangeText={setMessage} />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage} disabled={message.trim()===""}>
              {/* <Text style={styles.sendButtonText} >Send</Text> */}
              <Feather name="send" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  main: {
    flex: 1,
    flexDirection: "row",
  },
  sidebar: {
    width: "33%",
    backgroundColor: "#F3F4F6",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: "bold",
    padding: 16,
  },
  chatItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chatContent: {
    flex: 1,
  },
  chatName: {
    fontSize: 18,
    fontWeight: "600",
  },
  chatMessage: {
    color: "#6B7280",
    fontSize: 14,
  },
  chatTime: {
    color: "#9CA3AF",
    fontSize: 12,
  },
  chatArea: {
    flex: 1,
    padding: 16,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  
  messageList: {
    paddingBottom: 16,
  },
  messageContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    maxWidth: "75%",
  },
  userMessage: {
    backgroundColor: "#3B82F6",
    alignSelf: "flex-end",
  },
  otherMessage: {
    backgroundColor: "#E5E7EB",
    alignSelf: "flex-start",
  },
  userMessageText: {
    color: "#FFFFFF",
  },
  otherMessageText: {
    color: "#000000",
  },
  messageTime: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
    fontSize:16
  },
  sendButton: {
    backgroundColor: "#3B82F6",
    padding: 8,
    borderRadius: 8,
  },
  sendButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default ChatScreen;