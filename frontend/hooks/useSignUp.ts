import useAPI, { api } from "@/lib/api"



interface registerRequestProps{
email:string,name?:string,avatar?:string,supabaseId:string
}
const useSignUp=()=>{
    
    const registerUser=async(data:registerRequestProps)=>{
   try {
       const {data:registerReponse} = await api.post("/user/register",{...data})
       return registerReponse
   } catch (error) {
    console.log(error.message)
    return error
   }
    }
    return {registerUser}
}
export default useSignUp