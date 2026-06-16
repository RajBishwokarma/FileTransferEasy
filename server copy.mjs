// const express = require('express');
// const http = require('http');
// const { Server } = require('socket.io');
// const path = require('path');
import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url"; // Add this line


// Manually reconstruct __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, { 
    cors: { origin: "*" } 
});

// Serve everything inside the "public" folder to the browser
app.use(express.static(path.join(__dirname, 'public')));

// In-memory database to store active receiving rooms
// Structure: { "username_otp": { receiverId: "socket_id", password: "hash_or_string" } }
const activeRooms = {};

io.on('connection', (socket) => {
    console.log(`Device connected: ${socket.id}`);

    // 1. RECEIVER INSTANCE CREATION
    socket.on('create-instance', ({ username, password, otp }) => {
        const roomKey = `${username}_${otp}`;
        
        // Save the receiver's socket ID and password
        activeRooms[roomKey] = {
            receiverId: socket.id,
            password: password
        };
        
        socket.join(roomKey);
        console.log(`Room created: ${roomKey}`);
    });

    // 2. SENDER AUTHENTICATION & MATCHING
    socket.on('connect-sender', ({ username, password, otp }) => {
        const roomKey = `${username}_${otp}`;
        const room = activeRooms[roomKey];

        // Validation checks
        if (!room) {
            return socket.emit('connect-error', 'Instance not found. Check your credentials or OTP.');
        }
        if (room.password !== password) {
            return socket.emit('connect-error', 'Incorrect password.');
        }

        // Auth Success: Join the sender to the room
        socket.join(roomKey);
        socket.emit('connect-success');
        
        // Notify the receiver that the sender has successfully linked
        socket.to(room.receiverId).emit('sender-connected', { senderId: socket.id });
        console.log(`Sender ${socket.id} paired with Room: ${roomKey}`);
    });

    // 3. WEBRTC SIGNALING PASS-THROUGH
    // This forwards the ICE candidates and SDP offers/answers directly between devices
    socket.on('signal', ({ to, data }) => {
        io.to(to).emit('signal', { from: socket.id, data });
    });

    // 4. DISCONNECT CLEANUP
    socket.on('disconnecting', () => {
        // Check all rooms this socket was in
        for (const roomKey of socket.rooms) {
            if (activeRooms[roomKey]) {
                // If the receiver leaves, completely destroy the room
                if (activeRooms[roomKey].receiverId === socket.id) {
                    delete activeRooms[roomKey];
                }
                // Notify the remaining peer to reset their UI
                io.to(roomKey).emit('peer-disconnected');
            }
        }
        console.log(`Device disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Signaling server active at http://localhost:${PORT}`));
