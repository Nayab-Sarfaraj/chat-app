import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { supabase } from '@/lib/supabase'
import AntDesign from '@expo/vector-icons/AntDesign';
import Logo from '@/assets/Logo';
const HomeHeader = () => {
    const handleLogout=async()=>{
    await supabase.auth.signOut()
  }
  return (
    <View style={styles.header}>
      <Logo /> 
    
    <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
       <AntDesign name="logout" size={24} color="red" />
      </TouchableOpacity>
    
    </View>
  )
}

export default HomeHeader

const styles = StyleSheet.create({

     header:{
              width:"100%",flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:20
            },logoutBtn:{
              backgroundColor:'#f5f5f5',paddingVertical:10,paddingHorizontal:10,borderRadius:10
            },logoutText:{
              color:"white",fontSize:18,fontWeight:"500"
            }
})