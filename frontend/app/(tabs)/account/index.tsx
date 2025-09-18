import { useUserStore } from '@/store/user';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import BioCard from '@/components/BioCard';
const Account = () => {
  const { profileLoading, fetchProfile, profile, error,editBio } = useUserStore()
  const [isEditing,setIsEditing]=useState(false)
  const [bio,setBio]=useState(profile?.bio)
  const [isImageEditing,setIsImageEditing]=useState(false)

  useEffect(() => {
    fetchProfile()
    
  }, [])

  if (profileLoading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />
  const handleEdit=async()=>{
    if(bio===undefined||bio?.trim()==="")return
    await editBio(bio)
    setIsEditing(false)
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Profile Picture */}
    <View>
        <Image
        source={{ uri: profile?.avatar }}
        style={styles.imageStyle}
      />
      <TouchableOpacity style={styles.uploadBtn}>
        <AntDesign name="camera" size={24} color="white" />
      </TouchableOpacity>
    </View>

      {/* Name */}
      <Text style={styles.name}>{profile?.name}</Text>

      {/* Email */}
      <Text style={styles.email}>{profile?.email}</Text>

      {/* Joined At */}
      <Text style={styles.joinedAt}>
        Joined on {new Date(profile?.createdAt).toLocaleDateString()}
      </Text>

   <BioCard isEditing={isEditing} setBio={setBio} setIsEditing={setIsEditing} bio={bio} handleEdit={handleEdit} profile={profile} />
     
    </ScrollView>
  )
}

export default Account

const styles = StyleSheet.create({
  container: {
    paddingVertical: 30,
    flexGrow: 1,
    backgroundColor: "#f9fafb",
    alignItems: "center",
    justifyContent: "flex-start"
  },
  imageStyle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "wheat", 
  },
  name: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827", 
    marginVertical: 6,
  },
  email: {
    fontStyle: "italic",
    fontSize: 16,
    fontWeight: "400",
    color: "#6b7280", 
  },
  joinedAt: {
    marginTop: 8,
    fontSize: 14,
    color: "#9ca3af", 
  },
uploadBtn: {
  position: "absolute",
  bottom: 10,
  right: 10,
  backgroundColor: "blue", // Tailwind blue-600
  width: 40,
  height: 40,
  borderRadius: 20,
  alignItems: "center",
  justifyContent: "center",
  shadowColor: "#000",
  shadowOpacity: 0.15,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 4,
  elevation: 3,
}

})
