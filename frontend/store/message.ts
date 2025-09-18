import { api } from "@/lib/api";
import { create } from "zustand";

export const useMessageStore=create((set,get)=>({
loading:false,
messages:[],
error:null,
fetchConversation:async(recieverId:string)=>{
try {
set({loading:true,error:null})
const {data}=await api.get(`/message/${recieverId}`)
console.log(data)
set({messages:data.data})
} catch (error) {
    console.log("Error while fetching the messages",error)
    if(error instanceof Error)
    set({error:error.message})
}finally{
    set({loading:false})
}
},
sendMessage:async(recieverId:string,message:string)=>{
    try {
        set({loading:true,error:null})
       const {data}=await api.post(`/message/send/${recieverId}`,{message})
       console.log(data.data)
       const messages=get().messages
       set({messages:[...messages,data.data],loading:false})

    } catch (error) {
       console.log("Error while sending message",error) 
       if(error instanceof Error){
        set({error:error.message})
       }
    }
},
setMessages:(message)=>{
    console.log("calling event")
    const messages=get().messages
    messages.push(message)
    set({messages:messages})}
}))