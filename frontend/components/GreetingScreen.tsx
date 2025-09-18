import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Logo from '@/assets/Logo'
import { router } from 'expo-router'
import LottieView from 'lottie-react-native';

const GreetingScreen = () => {
  return (
     <View style={{flex:1,alignItems:"center",justifyContent:"center"}}>
<Logo width={150} height={150}  />

<Text style={{   fontSize: 25,
          textAlign: "center",
          fontWeight: "700",
          color: "#4F46E5",
          marginBottom: 6,}}>Loop</Text>
<Text style={{
       fontSize: 16,
          fontWeight: "400",
          fontStyle: "italic",
          color: "#6B7280",
          textAlign: "center",
          marginBottom: 20,
          paddingHorizontal: 10,
  
  }}>Fast. Secure. Fun conversations.</Text>

    <LottieView source={require('@/assets/MessageAnimation.json')} autoPlay loop style={{width:350,height:350}} />
    <TouchableOpacity style={{
  backgroundColor: "#4F46E5",
  paddingVertical: 14,
  paddingHorizontal: 32,
  borderRadius: 12,
  marginTop: 30,
  width: "80%"
}} onPress={()=>router.push("/sign-in")}>
  <Text style={{color: "white", fontSize: 16, fontWeight: "600", textAlign: "center"}}>
    Get Started
  </Text>
</TouchableOpacity>


  </View>
  )
}

export default GreetingScreen

const styles = StyleSheet.create({})