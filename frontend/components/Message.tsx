import { StyleSheet, Text, View } from "react-native";
import { formatDate } from "@/utils/formatDate";

const Message = ({ item, sender }) => {
  const isUser = item.senderId === sender?.id;

  return (
    <View
      style={[
        styles.messageWrapper,
        isUser ? styles.userWrapper : styles.otherWrapper,
      ]}
    >
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userMessage : styles.otherMessage,
        ]}
      >
        <Text
          style={isUser ? styles.userMessageText : styles.otherMessageText}
        >
          {item.message}
        </Text>
        <Text style={styles.messageTime}>
          {formatDate(item.createdAt)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  messageWrapper: {
    flexDirection: "row",
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  userWrapper: {
    justifyContent: "flex-end",
  },
  otherWrapper: {
    justifyContent: "flex-start",
  },
  messageContainer: {
    padding: 10,
    borderRadius: 16,
    maxWidth: "80%",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  userMessage: {
    backgroundColor: "#3B82F6",
    borderBottomRightRadius: 4, // square corner like chat bubbles
  },
  otherMessage: {
    backgroundColor: "#F0F0F0",
    borderBottomLeftRadius: 4,
  },
  userMessageText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  otherMessageText: {
    color: "#000000",
    fontSize: 16,
  },
  messageTime: {
    fontSize: 10,
    color: "#ffffffaa", // semi-transparent for user bubble
    marginTop: 4,
    alignSelf: "flex-end",
  },
});

export default Message;
