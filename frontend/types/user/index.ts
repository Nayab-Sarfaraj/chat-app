import { User } from "@supabase/supabase-js"

export interface UserFromBackend{
  _id:string
  name?:string
  avatar?:string
  supabaseId:string
  email:string
  bio:string
createdAt: string | Date
}

export interface UserStore {
  usersLoading:boolean,
  error: string | null;
  loading: boolean;
  token: string | null;
  user: User | null;
  users:UserFromBackend[] | []
  fetchUserAndSession: () => Promise<void>;
  fetchUsers:()=>Promise<void>
  setUserAndSession:(token:string | undefined,user:User | undefined)=>void
  profile:UserFromBackend | null
  fetchProfile:()=>Promise<void>
  profileLoading:boolean,
  editBio:(bio:string)=>Promise<void>
}