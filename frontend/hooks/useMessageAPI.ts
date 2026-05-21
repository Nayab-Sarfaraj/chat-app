import { api } from "@/lib/api";




const useMessageAPI=()=>{

    const useGetAllMessages=async(receiverId: string)=>{

          const { data } = await api.get(
          `/message/${receiverId}`
        );
        return data
    }
    return {useGetAllMessages}
}

export default useMessageAPI