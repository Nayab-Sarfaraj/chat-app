import { api } from "@/lib/api";




const useMessageAPI=()=>{
    
    const useGetAllMessages=async()=>{
       
          const { data } = await api.get(
          `/message/7117ba0b-3853-4003-8a95-073602ceca3f`
        );
        return data
    }
    return {useGetAllMessages}
}

export default useMessageAPI