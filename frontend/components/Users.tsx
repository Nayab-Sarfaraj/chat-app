import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { UserFromBackend } from '@/types/user'
interface IUsesComponentProps{
  users:UserFromBackend[] 
 navigateToChat:(user:UserFromBackend)=>void,
 activeUsers:string[]
}
const Users = ({users,activeUsers,navigateToChat}:IUsesComponentProps) => {
  return (
      <View style={styles.usersCardContainer}>
           {
            users.length>0&&users.map((user)=>(
              <TouchableOpacity key={user._id} style={styles.userCard} onPress={()=>navigateToChat(user)}>
              <View>
                  <Image source={{uri:user.avatar||"https://images.pexels.com/photos/3777622/pexels-photo-3777622.jpeg?cs=srgb&dl=pexels-holfotos-3777622.jpg&fm=jpg&_gl=1*1ek56a3*_ga*OTk1NzI5NTg0LjE3NTc5NTcyNzY.*_ga_8JE65Q40S6*czE3NTc5NTcyNzUkbzEkZzEkdDE3NTc5NTczOTIkajIwJGwwJGgw"}} style={styles.userImage} />
                <View style={[styles.userStatusStyle,activeUsers.includes(user.supabaseId)?styles.activeStatusColor:styles.inActiveStatusColor]}>
    
                </View>
              </View>
                <Text style={styles.username}>{user.name}</Text>
                
              </TouchableOpacity>
            ))
          }
         </View>
  )
}

export default Users

const styles = StyleSheet.create({ usersCardContainer:{
    width:"100%"
  },
  userCard:{
flexDirection:"row",alignItems:"center" ,justifyContent:"flex-start",width:"100%",marginVertical:10
  },
  userImage:{width:50,height:50 ,borderRadius:25,marginRight:10
            },
            username:{fontSize:20,fontWeight:"500"},
            userStatusStyle:{
              width:12,height:12,borderRadius:5,position:"absolute",bottom:0,right:10
            },activeStatusColor:{
backgroundColor:"green"
            },inActiveStatusColor:{ 
              backgroundColor:"grey"
            },})