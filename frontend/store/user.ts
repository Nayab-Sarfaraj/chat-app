import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { UserFromBackend, UserStore } from "@/types/user";
import { Alert } from "react-native";
import { create } from "zustand";


export const useUserStore = create<UserStore>((set,get) => ({
  usersLoading:false,
  user: null,
  error: null,
  loading: false,
  token: null,
  users:[],
  profile:null,
  profileLoading:false,
  fetchUserAndSession: async () => {
    set({ error: null, loading: true });
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      set({ loading: false, error: error.message });
    } else {
      set({
        user: data.session?.user ?? null,
        token: data.session?.access_token ?? null,
        loading: false,
      });
    }
  },
  fetchUsers:async()=> {
     try {
     
      set({usersLoading:true,error:null})
      console.log("calling")
           const {data}=await api.get("/user/get-all-user")
           console.log(data)
           set({users:data.data,usersLoading:false})   
     } catch (error) {
        console.error("Error while fetching the users",error?.message)
        if(error instanceof Error)set({error:error.message})
       
        
     }
  },
  setUserAndSession:(token,user)=>{
set({token:token,user:user})
  },
  fetchProfile:async()=>{
    try {
      set({profileLoading:true,error:null})
      const {data}=await api.get("/user")
      console.log(data)
      set({profile:data.data,profileLoading:false})
    } catch (error) {
      console.log("Error while fetching the profile",error)
      if(error instanceof Error)set({error:error.message})
    }
  },editBio:async(bio:string)=>{
    try {
      set({error:null})
await api.patch("/user",{bio})
const profile=get().profile as UserFromBackend
set({profile:{...profile,bio}})
    } catch (error) {
      console.log("Error while updating the bio",error)
      if(error instanceof Error)set({error:error.message})
        Alert.alert("Error","Unable to update bio")
    }
  }
}));
