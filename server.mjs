
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http"; // 1. Import HTTP wrapper
import { Server } from "socket.io";   // 2. Import Socket.io


// Replicate __dirname functionality in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Create the combined server instance
const httpServer = createServer(app); 
// const io = new Server(httpServer);
const io = new Server(httpServer, {
    transports: ['websocket'] // Allows only raw web sockets, disabling long-polling
});

// This creates the file-serving middleware, but doesn't activate it yet
const fileServer = express.static(path.join(__dirname, "public")); 

app.use(fileServer)


// Fallback path handler for room links
app.get('/room/:roomId', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io Event Handling
// io.on("connection", (socket) => {
//     console.log(`User connected: ${socket.id}`);
    
//     //  (Creator)
//     socket.on("create-room", async (roomId) => {
//         try {
//             const finalRoomId = !roomId ||roomId === ""?socket.id: roomId
                
//             await socket.join(finalRoomId);
//             // 2. BUG FIX: Look up finalRoomId (not roomId) and convert the Set to an Array
//             const roomSet = io.sockets.adapter.rooms.get(finalRoomId);
//             const allPlayers = roomSet ? Array.from(roomSet) : [];
//             console.log(`🏠 Room created: [${finalRoomId}] by User: ${socket.id}`);
//             console.log(typeof(allPlayers))

//             socket.emit("roomStatus", {allPlayers, roomId: finalRoomId, myId: socket.id, status: true, msg:"The room has been created."})
//         } catch (error) {
//             console.log(`error creating room ${roomId} by ${socket.id}`);
            
//             socket.emit("roomStatus", {roomId, myId: socket.id, status: false, msg:"failed creating room."})
            
//         }
//     });


//     //  (Joiner)
//     socket.on("join-room", (roomId) => {
//         // Check if the room actually exists before joining
//         const roomExists = io.sockets.adapter.rooms.has(roomId);
//         // console.log(io.sockets.adapter);
        

//         if (roomExists) {
//             socket.join(roomId);
//             console.log(`👥 User ${socket.id} successfully joined Room: [${roomId}]`);
            
            
//             const roomSet = io.sockets.adapter.rooms.get(roomId);
//             const allPlayers = roomSet ? Array.from(roomSet) : [];
//             console.log(io.sockets.adapter.rooms.get(roomId));
            
        
//             // Alert the host inside that specific room that their peer has arrived!
//             io.to(roomId).emit("joiningRoom", { allPlayers, peerId: socket.id, roomId, joined: true, msg: `👥 User ${socket.id} successfully joined Room: [${roomId}]` });
//         } else {
//             console.log(`❌ Join failed. Room [${roomId}] does not exist.`);
//             socket.emit("joiningRoom", {msg:"This share room does not exist or has expired.", joined: false});
//         }
//     });
//     socket.on("tryDisconnect", (data) => {
//         console.log(`-- ${data.userId} has left the Chat.`);
//         socket.emit("roomStatus", { status: false, msg: "You have left the chat room." });
        
//         socket.leave(data.roomId)
        
//         const roomSet = io.sockets.adapter.rooms.get(data.roomId);
//         const allPlayers = roomSet ? Array.from(roomSet) : [];
        
//         io.to(data.roomId).emit("isDisconnected", {allPlayers, msg: `${data.userId} has left the Chat.`})
//     })

//     socket.on("disconnect", () => {
//         console.log(`User disconnected: ${socket.id}`);
//         // io.to(roomId).emit("isDisconnected",{isConnected: false, msg: "u have been disconnected successfully."})
//         socket.emit("isDisconnected",{msg: "u have been disconnected successfully.",isConnected: false })
//     });
// });
// Socket.io Event Handling
io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);
    
    //  (Creator)
    socket.on("create-room", async (roomId) => {
        try {
            const finalRoomId = !roomId || roomId === "" ? socket.id : roomId;
                
            await socket.join(finalRoomId);
            const roomSet = io.sockets.adapter.rooms.get(finalRoomId);
            const allPlayers = roomSet ? Array.from(roomSet) : [];
            console.log(`🏠 Room created: [${finalRoomId}] by User: ${socket.id}`);

            socket.emit("roomStatus", {allPlayers, roomId: finalRoomId, myId: socket.id, status: true, msg:"The room has been created."});
        } catch (error) {
            console.log(`error creating room ${roomId} by ${socket.id}`);
            socket.emit("roomStatus", {roomId, myId: socket.id, status: false, msg:"failed creating room."});
        }
    });

    //  (Joiner)
    socket.on("join-room", (roomId) => {
        const roomExists = io.sockets.adapter.rooms.has(roomId);

        if (roomExists) {
            socket.join(roomId);
            console.log(`👥 User ${socket.id} successfully joined Room: [${roomId}]`);
            
            const roomSet = io.sockets.adapter.rooms.get(roomId);
            const allPlayers = roomSet ? Array.from(roomSet) : [];
            
            // Sync up everyone inside the room with the updated list of users
            io.to(roomId).emit("roomStatus", { allPlayers, roomId, status: true, msg: `👥 User ${socket.id} joined.` });
        } else {
            console.log(`❌ Join failed. Room [${roomId}] does not exist.`);
            socket.emit("roomStatus", {msg:"This share room does not exist or has expired.", status: false});
        }
    });

    // Handle Leave/Disconnect Button click
    socket.on("tryDisconnect", (data) => {
        console.log(`-- ${socket.id} is leaving room: ${data.roomId}`);
        
        // 1. Tell ONLY the person who clicked disconnect to drop back to home page UI
        socket.emit("roomStatus", { status: false, msg: "You have left the chat room." });
        
        // 2. Remove the socket from the room
        socket.leave(data.roomId);
        
        // 3. Gather who is left inside that room AFTER the user dropped out
        const roomSet = io.sockets.adapter.rooms.get(data.roomId);
        const allPlayers = roomSet ? Array.from(roomSet) : [];
        
        // 4. Update the remaining room inhabitants with the fresh player array
        io.to(data.roomId).emit("roomStatus", {
            allPlayers, 
            roomId: data.roomId, 
            status: true, 
            msg: `A user has left the chat.`
        });
    });

    // Handle Browser Refresh or Close Tab
    socket.on("disconnecting", () => {
        console.log(`User disconnecting (Refresh/Close): ${socket.id}`);
        
        // Loop through all rooms this specific socket was actively in before dropping
        for (const roomId of socket.rooms) {
            if (roomId !== socket.id) { // Avoid processing the socket's private room ID
                
                // Get the current list of players
                const roomSet = io.sockets.adapter.rooms.get(roomId);
                if (roomSet) {
                    // Convert Set to array and filter out the current user who is leaving right now
                    const allPlayers = Array.from(roomSet).filter(id => id !== socket.id);
                    
                    // Broadcast to everyone else remaining in that room to update their UI user list panel
                    socket.to(roomId).emit("roomStatus", {
                        allPlayers,
                        roomId,
                        status: true,
                        msg: `A player dropped connection.`
                    });
                }
            }
        }
    });
});


const PORT = process.env.PORT || 5000;

// CRITICAL: Listen using httpServer instead of app.listen
httpServer.listen(PORT, () => {
    console.log(`🚀 Signaling server active at http://localhost:${PORT} \ for Wifi http://192.168.18.88:5000/`);
});