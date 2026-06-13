import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { socket } from "../connection";
type Message = {
  sender: string;
  text: string;
};

const ChatPage = () => {
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const navigate = useNavigate();
  const { roomId } = useParams();

  useEffect(() => {
    socket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if(data.type ==="user_joined"){
        setMessages(prev => [
            ...prev,
            {
                sender: "system",
                text: `${data.username} joined`
            }
            ]);
      }
      if(data.type ==="user_left"){
        setMessages(prev => [
            ...prev,
            {
                sender: "system",
                text: `${data.username} left`
            }
            ]);
      }

       if (data.type === "message") {
            setMessages(prev => [
            ...prev,
            {
                sender: data.username,
                text: data.message
            }
            ]);
        }
    };
  }, []);

  function sendmessage() {
    if (!message.trim()) return;

    socket.send(
      JSON.stringify({
        type: "message",
        payload: {
          roomid: roomId,
          message: message,
        },
      })
    );

    setMessages((prev) => [
      ...prev,
      {
        sender: "me",
        text: message,
      },
    ]);

    setMessage("");
  }
  function leaveRoom() {
    socket.close();
    navigate("/");
}
  return (
    <>
        <div className="page">
            <div className="chatcontainer">
                <div className="chatheader">
                    <h2>Room: {roomId}</h2>
                    <button onClick={leaveRoom}>Leave</button>
                </div>
                <div className="chatarea">
                    {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={
                        msg.sender === "system"
                            ? "system-message"
                            : msg.sender === "me"
                            ? "message-row me"
                            : "message-row other"
                        }
                    >
                        {msg.sender === "system" ? (
                        <span>{msg.text}</span>
                        ) : (
                        <div className="message-bubble">
                            <small>{msg.sender}</small>
                            <p>{msg.text}</p>
                        </div>
                        )}
                    </div>
                    ))}
                </div>
                <div className="inputarea">
                    <input
                    type="text"
                    placeholder="enter message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    />

                    <button onClick={sendmessage}>Send</button>
                </div>
            </div>
        </div>
      
    </>
  );
};

export default ChatPage;