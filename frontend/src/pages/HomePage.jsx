import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {socket} from '../connection'


const HomePage = () => {
    const [roomId,setRoomId] = useState("");
    const [username, setUsername] = useState("");
    const navigate = useNavigate();
    useEffect(()=>{
        socket.onmessage=(e)=>{
            const data = JSON.parse(e.data);
            if(data.type=='room-created'){
                setRoomId(data.roomId);
                navigate(`/chat/${data.roomId}`);
            }
            if(data.type =='joined-room'){
                navigate(`/chat/${roomId}`)
                return;
            }
            if (data =="room does not exist"){
                alert(data);
                return;
            }
        }
    },[navigate,roomId]);
    function createRoom(){
        socket.send(JSON.stringify({
            type:"create",
            payload:{
                username
            }
        }));
    }
    function joinRoom(){
        if(!roomId.trim()) return;
        socket.send(JSON.stringify({
            type:"join",
            payload:{
                roomid:roomId,
                username
            }
        }))
    }
  return (
    <>
        <div className="home-page">
        <div className="home-card">

            <h1>Chat App</h1>

            <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            />

            <input
            type="text"
            placeholder="Enter room id"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            />

            <div className="button-group">
            <button onClick={createRoom}>
                Create Room
            </button>

            <button onClick={joinRoom}>
                Join Room
            </button>
            </div>

        </div>
        </div>
    </>
  )
}

export default HomePage