import { StyleSheet, Text, View } from "react-native";

const Message = ({ item,sender }) => {
    
    
    return(
  <View
    style={[
      styles.messageContainer,
      item.senderId === sender?.id ? styles.userMessage : styles.otherMessage,
    ]}
  >
    <Text
      style={
        item.senderId === sender?.id
          ? styles.userMessageText
          : styles.otherMessageText
      }
    >
      {item.message}
    </Text>
    <Text style={styles.messageTime}>{item.createdAt}</Text>
  </View>
)};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  main: {
    flex: 1,
    flexDirection: "row",
  },
  sidebar: {
    width: "33%",
    backgroundColor: "#F3F4F6",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: "bold",
    padding: 16,
  },
  chatItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chatContent: {
    flex: 1,
  },
  chatName: {
    fontSize: 18,
    fontWeight: "600",
  },
  chatMessage: {
    color: "#6B7280",
    fontSize: 14,
  },
  chatTime: {
    color: "#9CA3AF",
    fontSize: 12,
  },
  chatArea: {
    flex: 1,
    padding: 16,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: "600",
    
  },
  messageList: {
    paddingBottom: 16,
  },
  messageContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    maxWidth: "75%",
  },
  userMessage: {
    backgroundColor: "#3B82F6",
    alignSelf: "flex-end",
  },
  otherMessage: {
    backgroundColor: "#E5E7EB",
    alignSelf: "flex-start",
  },
  userMessageText: {
    color: "#FFFFFF",
  },
  otherMessageText: {
    color: "#000000",
  },
  messageTime: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: "#3B82F6",
    padding: 8,
    borderRadius: 8,
  },
  sendButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default Message;