import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: 'blue',headerShown:false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
        }}
      />
       <Tabs.Screen
      name='channel/index'
      options={{
        title:"Channels",
        tabBarIcon:({size,color})=><FontAwesome5 name="users" size={size} color={color} />
      }}
      
      
      />
      <Tabs.Screen 
      name='confession/index'
      options={{
        title:"Confession",
tabBarIcon:({size,color})=><FontAwesome5 name="users" size={size} color={color} />
      }}
      />
      <Tabs.Screen
      name='account/index'
      options={{
        title:"Account",
        tabBarIcon:({color,size})=><FontAwesome5 name="user-alt" size={size} color={color} />
      }}
      
      />

    
    </Tabs>
  );
}
