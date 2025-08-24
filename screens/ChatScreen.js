"use client"

import { useState, useEffect, useRef, memo } from "react"
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { auth, db } from "../firebase"
import { doc, getDoc } from "firebase/firestore"
import { sendMessage, listenToMessages } from "../services/chatService"

const { width } = Dimensions.get("window")

// Memoized bubble (keeping your performance optimization)
const MessageBubble = memo(({ item, isCurrentUser }) => (
  <View style={[styles.messageContainer, isCurrentUser ? styles.currentUserContainer : styles.otherUserContainer]}>
    {!isCurrentUser && (
      <View style={styles.avatarContainer}>
        <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.avatar}>
          <Text style={styles.avatarText}>{item.senderName?.charAt(0)?.toUpperCase() || "U"}</Text>
        </LinearGradient>
      </View>
    )}

    <View style={styles.messageContent}>
      {!isCurrentUser && <Text style={styles.senderName}>{item.senderName || "Unknown"}</Text>}

      <View style={[styles.messageBubble, isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble]}>
        {isCurrentUser ? (
          <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.currentUserGradient}>
            <Text style={styles.currentUserText}>{item.text}</Text>
          </LinearGradient>
        ) : (
          <Text style={styles.otherUserText}>{item.text}</Text>
        )}
      </View>

      <Text style={[styles.timestamp, isCurrentUser ? styles.currentUserTimestamp : styles.otherUserTimestamp]}>
        {item.timestamp?.seconds
          ? new Date(item.timestamp.seconds * 1000).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
          : ""}
      </Text>
    </View>

    {isCurrentUser && (
      <View style={styles.avatarContainer}>
        <LinearGradient colors={["#10b981", "#059669"]} style={styles.avatar}>
          <Ionicons name="person" size={16} color="white" />
        </LinearGradient>
      </View>
    )}
  </View>
))

const EmptyState = () => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIcon}>
      <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.emptyIconGradient}>
        <Ionicons name="chatbubbles" size={32} color="white" />
      </LinearGradient>
    </View>
    <Text style={styles.emptyTitle}>Start the conversation</Text>
    <Text style={styles.emptySubtitle}>Send your first message to get things started</Text>
  </View>
)

export default function ChatScreen({ route, navigation }) {
  const { groupId } = route.params
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([])
  const [groupName, setGroupName] = useState("Loading...")
  const [groupMemberCount, setGroupMemberCount] = useState(0)
  const flatListRef = useRef(null)

  // Subscribe to Firestore (keeping your implementation)
  useEffect(() => {
    const unsubscribe = listenToMessages(groupId, setMessages)
    return () => unsubscribe()
  }, [groupId])

  // Fetch group meta (keeping your implementation)
  useEffect(() => {
    const fetchGroupDetails = async () => {
      try {
        const groupDoc = await getDoc(doc(db, "groups", groupId))
        if (groupDoc.exists()) {
          const groupData = groupDoc.data()
          setGroupName(groupData.name || "Team Chat")
          setGroupMemberCount(groupData.members?.length || 0)
        } else {
          setGroupName("Team Chat")
        }
      } catch (error) {
        console.error("Error fetching group details:", error)
        setGroupName("Team Chat")
      }
    }
    fetchGroupDetails()
  }, [groupId])

  // Auto scroll ONLY when new messages arrive (keeping your optimization)
  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true })
    }
  }, [messages.length])

  const handleSend = () => {
    if (message.trim() === "") return
    sendMessage(groupId, message.trim())
    setMessage("")
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      {/* Enhanced Header */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <View style={styles.groupAvatar}>
              <LinearGradient colors={["#8b5cf6", "#7c3aed"]} style={styles.groupAvatarGradient}>
                <Ionicons name="people" size={20} color="white" />
              </LinearGradient>
            </View>
            <View style={styles.headerText}>
              <Text style={styles.groupName}>{groupName}</Text>
              <Text style={styles.groupStatus}>
                {groupMemberCount > 0
                  ? `${groupMemberCount} members • ${messages.length} messages`
                  : `${messages.length} messages`}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
      </LinearGradient>

      {/* Messages List */}
      <View style={styles.messagesContainer}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={({ item }) => (
            <MessageBubble item={item} isCurrentUser={item.senderId === auth.currentUser?.uid} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          removeClippedSubviews={false}
          ListEmptyComponent={<EmptyState />}
        />
      </View>

      {/* Enhanced Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          
          <View style={styles.textInputContainer}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Type your message..."
              placeholderTextColor="#64748b"
              style={styles.textInput}
              multiline
              maxLength={500}
              autoCorrect
              autoCapitalize="sentences"
              keyboardAppearance="dark"
            />
          </View>

          

          <TouchableOpacity
            style={[styles.sendButton, message.trim() ? styles.sendButtonActive : styles.sendButtonInactive]}
            onPress={handleSend}
            disabled={!message.trim()}
          >
            <LinearGradient
              colors={message.trim() ? ["#10b981", "#059669"] : ["#64748b", "#475569"]}
              style={styles.sendButtonGradient}
            >
              <Ionicons name="send" size={18} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  header: {
    paddingTop: StatusBar.currentHeight || 74,
    paddingBottom: 20,
    paddingHorizontal: 20,
    position: "relative",
    overflow: "hidden",

  },
  floatingElement: {
    position: "absolute",
    borderRadius: 50,
    opacity: 0.1,
  },
  element1: {
    width: 80,
    height: 80,
    backgroundColor: "#8b5cf6",
    top: -40,
    right: -20,
  },
  element2: {
    width: 60,
    height: 60,
    backgroundColor: "#10b981",
    bottom: -30,
    left: -20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  groupAvatar: {
    marginRight: 12,
  },
  groupAvatarGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#8b5cf6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  headerText: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 2,
  },
  groupStatus: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
  },
  moreButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  messagesList: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    flexGrow: 1,
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-end",
  },
  currentUserContainer: {
    justifyContent: "flex-end",
  },
  otherUserContainer: {
    justifyContent: "flex-start",
  },
  avatarContainer: {
    marginHorizontal: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "700",
    color: "white",
  },
  messageContent: {
    flex: 1,
    maxWidth: width * 0.75,
  },
  senderName: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
    marginBottom: 4,
    marginLeft: 12,
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 4,
  },
  currentUserBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  otherUserBubble: {
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
  },
  currentUserGradient: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  currentUserText: {
    fontSize: 15,
    color: "white",
    fontWeight: "500",
    lineHeight: 20,
  },
  otherUserText: {
    fontSize: 15,
    color: "#f8fafc",
    fontWeight: "500",
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    fontWeight: "500",
    marginHorizontal: 12,
  },
  currentUserTimestamp: {
    color: "#94a3b8",
    textAlign: "right",
  },
  otherUserTimestamp: {
    color: "#64748b",
    textAlign: "left",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: 20,
  },
  emptyIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    fontWeight: "500",
  },
  inputContainer: {
    margin: 16,
    marginBottom: Platform.OS === "ios" ? 34 : 16,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    maxHeight: 120,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(148, 163, 184, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  textInput: {
    fontSize: 16,
    color: "#f8fafc",
    fontWeight: "500",
    minHeight: 20,
    maxHeight: 96,
    paddingVertical: 8,
    paddingHorizontal: 4,
    textAlignVertical: "top",
    includeFontPadding: false,
    lineHeight: 20,
  },
  emojiButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(148, 163, 184, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButton: {
    // No additional styles needed
  },
  sendButtonActive: {
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  sendButtonInactive: {
    opacity: 0.6,
  },
  sendButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
})
