import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:4000", {
  auth: {
    token: localStorage.getItem("token")
  }
});

function App() {
  const [channels, setChannels] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);

  const token = localStorage.getItem("token");

  // ✅ Load channels
  useEffect(() => {
    fetch("http://localhost:4000/channels", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => setChannels(data));
  }, []);

  // ✅ Socket listeners
  useEffect(() => {
    socket.on("message_history", msgs => {
      setMessages(msgs);
    });

    socket.on("new_message", msg => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on("online_users", users => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off("message_history");
      socket.off("new_message");
      socket.off("online_users");
    };
  }, []);

  // ✅ Join channel
  const joinChannel = (channel) => {
    setCurrentChannel(channel);
    setMessages([]);
    socket.emit("join_channel", channel.id);
  };

  // ✅ Send message
  const sendMessage = () => {
    if (!text.trim()) return;
    socket.emit("send_message", {
      channelId: currentChannel.id,
      text
    });
    setText("");
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>

      {/* CHANNEL LIST */}
      <div style={{ width: 200, borderRight: "1px solid #ccc", padding: 10 }}>
        <h3>Channels</h3>
        {channels.map(ch => (
          <div
            key={ch.id}
            onClick={() => joinChannel(ch)}
            style={{ cursor: "pointer", padding: 5 }}
          >
            #{ch.name}
          </div>
        ))}
      </div>

      {/* CHAT WINDOW */}
      <div style={{ flex: 1, padding: 10 }}>
        {currentChannel ? (
          <>
            <h3>#{currentChannel.name}</h3>

            <div style={{ height: 350, overflowY: "auto", border: "1px solid #ddd", padding: 8 }}>
              {messages.map((m, i) => (
                <div key={i}>
                  <b>{m.user}</b>: {m.text} <small>({m.time})</small>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 10 }}>
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Type message..."
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </>
        ) : (
          <p>Select a channel</p>
        )}
      </div>

      {/* ONLINE USERS */}
      <div style={{ width: 180, borderLeft: "1px solid #ccc", padding: 10 }}>
        <h3>Online</h3>
        {onlineUsers.map((u, i) => (
          <div key={i}>🟢 {u}</div>
        ))}
      </div>

    </div>
  );
}

export default App;
