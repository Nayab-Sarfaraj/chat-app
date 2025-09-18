import { api } from "@/lib/api"
import { useEffect, useState } from "react"

const useUsersAPI=()=>{
    
    const [users,setUsers]=useState([])
    const getAllUsers=async()=>{
     try {
           const {data}=await api.get("/user/get-all-user")
        //    console.log(data)
           setUsers(data.data)
           return data.data
     } catch (error) {
        console.error("Error while fetching the user",error)
     }
    }
    useEffect(()=>{
        getAllUsers()
    })
    return {getAllUsers,users}
}

export default useUsersAPI