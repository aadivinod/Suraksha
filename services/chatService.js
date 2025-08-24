// services/chatService.js
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth } from "../firebase";

// Send a message
export async function sendMessage(groupId, text) {
  if (!auth.currentUser) return;

  await addDoc(collection(db, "groups", groupId, "messages"), {
    senderId: auth.currentUser.uid,
    text,
    timestamp: serverTimestamp(),
    status: "sent"
  });
}

// Listen to messages and also fetch user names
export function listenToMessages(groupId, callback) {
  const q = query(
    collection(db, "groups", groupId, "messages"),
    orderBy("timestamp", "asc")
  );

  return onSnapshot(q, async (snapshot) => {
    const msgs = await Promise.all(
      snapshot.docs.map(async (docSnap) => {
        const data = docSnap.data();
        let senderName = data.senderId;

        // Fetch name from users collection
        try {
          const userDoc = await getDoc(doc(db, "users", data.senderId));
          if (userDoc.exists()) {
            senderName = userDoc.data().name;
          }
        } catch (err) {
          console.error("Error fetching user:", err);
        }

        return { id: docSnap.id, ...data, senderName };
      })
    );
    callback(msgs);
  });
}
