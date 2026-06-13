import {WebSocketServer} from 'ws'
import {nanoid} from 'nanoid'
import { type } from 'node:os';

const wss = new WebSocketServer({port:8080});
const rooms = new Map()
wss.on("connection",(socket)=>{
    socket.on("message",(message)=>{
        let m;
        try {
            m = JSON.parse(message);
        } catch {
            socket.send(JSON.stringify({
                type: "error",
                message: "Invalid JSON"
            }));
            return;
        }
        if(m.type=='create'){
            let roomId;
            do{
                roomId = nanoid(6);
            }while(rooms.has(roomId));
            rooms.set(roomId,new Set())
            rooms.get(roomId).add(socket);
            socket.username = m.payload.username;
            socket.roomId = roomId;
            socket.send(JSON.stringify({
            type: "room-created",
            roomId
            }));
        }
        if(m.type=='join'){
            const roomId = m.payload.roomid;
            if(rooms.has(roomId)){
                rooms.get(roomId).add(socket);
                socket.roomId = roomId;
                socket.username = m.payload.username;
                socket.send(JSON.stringify({
                    type:"joined-room"
                }))
                rooms.get(roomId).forEach(s=>{
                    s.send(JSON.stringify({
                        type: "user_joined",
                        username: socket.username
                    }))
                })
            }else{
                socket.send("room does not exist");
            }
        }
        if(m.type=='message'){
            const roomId = m.payload.roomid;
            const text = m.payload.message;
            const sockets = rooms.get(roomId);
            if(sockets!=null){
                sockets.forEach(s => {
                if(socket!=s){
                    s.send(JSON.stringify({
                        type: "message",
                        username: socket.username,
                        message: text
                    }));
                }
            });
            }
        }
    })
    socket.on("close",()=>{
        const roomId = socket.roomId;
        if(!roomId) return;
        const sockets = rooms.get(roomId);
        if(!sockets) return;
        sockets.forEach(s=>{
            s.send(JSON.stringify({
            type: "user_left",
            username: socket.username
        }))
        })
        sockets.delete(socket);
        if(sockets.size===0){
            rooms.delete(roomId);
        } 
    })
})
