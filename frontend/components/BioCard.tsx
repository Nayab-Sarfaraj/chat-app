import { Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { UserFromBackend } from '@/types/user'
interface IBioCardProps{
    bio:string,
    profile:UserFromBackend | null,
    handleEdit:()=>Promise<void>
    isEditing:boolean
      setBio: React.Dispatch<React.SetStateAction<string >>
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>
}
const BioCard = ({isEditing,bio,setBio,profile,handleEdit,setIsEditing}:IBioCardProps) => {
  return (
   <>
   {
    isEditing?( <View>
            <View style={styles.bioCard}>
<TextInput value={bio} onChangeText={setBio} placeholder='Bio' multiline={true} />
            </View>
             <View style={styles.bioEditBtnContainer}>
              <Button title='Cancel' onPress={()=>{setIsEditing(false)
               setBio(profile?.bio || "")
              }} />
             <Button title="Save" onPress={handleEdit} />
            </View>
         </View>):( <View style={styles.bioCard}>
           
            
               <Text style={styles.bioText}>
             {profile?.bio || "No Bio added yet 🚀"}
           </Text>
           <TouchableOpacity style={styles.editBtn} onPress={()=>setIsEditing(true)}>
           <MaterialCommunityIcons name="folder-edit-outline" size={24} color="blue" />
           </TouchableOpacity>
            
             
         </View>)
   }
   
        
        
   </>
  )
}

export default BioCard

const styles = StyleSheet.create({  bioCard: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 12,
    width: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  bioText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#374151", 
    textAlign: "center"
  },editBtn:{
    position:"absolute",
    top:-8,right:-1
  },bioEditBtnContainer:{
    flexDirection:"row",alignContent:"center",gap:15,marginVertical:10,justifyContent:"flex-end",width:"80%"
  },})