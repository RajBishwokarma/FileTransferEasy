
// pocket storage
let allusers = ["test"]
const usersMsges = [{user: "tester", message: "fuck u"}]

// Element refrence 
const rootDiv = document.querySelector(".root")
const headDiv = document.querySelector(".head")
const homePageUI = `
            <div class="btns">
                <button class="create">Host</button>
                <button class="join">join</button>
            </div>
            <div class="creJoinUI"> 
                "Please select one of the above."
            </div>`
const chatAppUI = `
            <div class="chatAppCon"> 
                <div class="chatSection">
                    <div class="chatUserNames">
                        ${
                            allusers.map( user  => `
                        <div class="chatUserNameTextSizeTemplate">
                            ${user}
                        </div>`).join()
                        }
                        <div class="chatUserNameTextSizeTemplate">
                            IYDJ4cs9TZv-OFLVAAAG
                        </div>
                        <div class="chatUserNameTextSizeTemplate">
                            IYDJ4cs9TZv-OFLVAAAG
                        </div>
                    </div>
                    <div class="msgedSection">
                        <button class="msgedDisConnectBtn">X</button>
                        <div class="userNameupchat">IYDJ4cs9TZv-OFLVAAAG </div>
                        <div class="msgedCon">hello </div>

                    </div>
                </div>
                <div class="msgSection">
                    <input class="msgInp" type="text">
                    <button class="sendMsgBtn">Send</button>

                </div>
            </div>`
const mainBodyDiv = document.querySelector(".main") 
console.log(rootDiv);

let sendConnectBtn = null
let userNameS = null
let passWordS = null
let otpS = null
let chosenRoomId = null



// const socket = io(); 
// Force immediate WebSocket transport upgrade
const socket = io({
    transports: ['websocket']
});
const metaSocketThings = {
    userId: null,
    inRoom: { status: false, roomId: null },
} 


// Check the URL as soon as the page opens


const goToHomePage = async() => {
    window.history.pushState({}, '', '/'); 
}
const handleHomePage = ()=>{

    mainBodyDiv.innerHTML = homePageUI

    const creJoinUI = document.querySelector(".creJoinUI")
    const joinBtn = document.querySelector(".join")
    const createBtn = document.querySelector(".create")

    joinBtn.addEventListener('click', ()=> joinUILogic(creJoinUI))
    createBtn.addEventListener('click', ()=> createUILogic(creJoinUI))
}
const createUILogic = async(creJoinUI) => {
    console.log(creJoinUI);
    creJoinUI.innerHTML = `
                <div class="createUI">
                    Room Id: <input type="text" class="Sotp"></div>
                </div>
                <div class="createBtn">
                    <button class="createBtn1">Create</button>
                </div>
                <div class="createdCon">
                    <div class="qrcode-container"></div>
                    <div class="otpHash"></div>
                    <div class="otpLink"></div>
                </div>
    ` //nice
    const createBtn = document.querySelector(".createBtn")
    otpS = document.querySelector(".Sotp")
    if (!createBtn) return;
    createBtn.addEventListener('click', ()=> {
        if (otpS===null) {
            console.log("Please try again.");
            return;
        }
        socket.emit("create-room", otpS.value)
    })
}
const joinUILogic = async(creJoinUI) => {
    console.log(creJoinUI);
    creJoinUI.innerHTML = `
        <div class="connectUI">
            OTP: <input type="text" class="Sotp"></div>
        </div>
        <div class="connectBtn">
            <button class="sendConnect">Join Room</button>
        </div>
    ` //nice
    sendConnectBtn = document.querySelector(".sendConnect")
    otpS = document.querySelector(".Sotp")
    if (!sendConnectBtn) return;
    sendConnectBtn.addEventListener('click', ()=> {
        
        if (!otpS || !otpS.value.trim()) {
            console.log("Please enter an OTP before a room.");
            return;
        }
        socket.emit("join-room", otpS.value)
        
    })


    
}

const currentPath = window.location.pathname; 

if (currentPath.startsWith('/room/')) {
    // Extract the room ID string from the path
    const urlRoomId = currentPath.split('/')[2]; 
    console.log("Scanned room detected:", urlRoomId);

    // 1. Hide the initial selection buttons since they arrived via link
    // document.querySelector(".btns").style.display = "none";

    // 2. Inject the Invite UI directly into your main container
    mainBodyDiv.innerHTML = `
        <div class="inviteBox">
            <h3>You have been invited to join room: <span class="roomHighlight">${urlRoomId}</span></h3>
            <div class="inviteBtns">
                <button class="confirmJoin">Click to Join</button>
                <button class="cancelJoin">Cancel</button>
            </div>
        </div>
    `;

    // 3. Set up listeners for the new confirmation buttons
    const confirmBtn = document.querySelector(".confirmJoin");
    const cancelBtn = document.querySelector(".cancelJoin");

    confirmBtn.addEventListener("click", () => {

        socket.emit("join-room", urlRoomId)

        console.log(`Sending join signal to server for room: ${urlRoomId}`);
        // This is where you will do: socket.emit("join-room", urlRoomId);
    });

    cancelBtn.addEventListener("click", () => {
        // Clear the URL back to normal and reload the home screen
        // window.location.href = "/"; 
        window.history.pushState({}, '', '/'); 
        handleHomePage()
    });
} else {
    handleHomePage()
}
headDiv.addEventListener('click', goToHomePage)


// socket calls
socket.on("roomStatus", (room)=>{
    console.log(room);
    
    if (!room.status){
        console.log(room.msg);
        const creJoinUI = document.querySelector(".creJoinUI")
        creJoinUI.innerHTML = `<div>
        ${room.msg}
        </div>`
    }
    console.log(room.allPlayers);
    
    metaSocketThings.inRoom = { status: true, roomId: room.roomId }

    const otpHash = document.querySelector(".otpHash")
    console.log(otpHash);
    
    const otpLink = document.querySelector(".otpLink")

    otpHash.innerHTML= otpS.value
    
    const inviteUrl = `http://${window.location.host}/room/${room.roomId}`;
    otpLink.innerText = inviteUrl

    // Step B: Clear any old QR matrices inside the container target
    const qrContainer = document.querySelector(".qrcode-container");
    qrContainer.innerHTML = "";

    // Step C: Execute the generation engine
    new QRCode(qrContainer, {
        text: inviteUrl,
        width: 256,
        height: 256,
        colorDark: "#000000",
        colorLight: "#ffffff"
    });
    // if (currentPath.startsWith('/room/')) {
    //     window.location.href = "/"; 
    // }
    mainBodyDiv.innerHTML = chatAppUI
    const disConnectBtn = document.querySelector(".msgedDisConnectBtn")
    console.log(disConnectBtn);
    console.log(metaSocketThings);

    allusers = room.allPlayers
        console.log(allusers);
    const newDivParent = document.querySelector(".chatUserNames")
    newDivParent.innerHTML = `${
        room.allPlayers.map(player=>`<div class="chatUserNameTextSizeTemplate">${player}</div>`).join('')
    }`
                    // <div class="chatUserNames">
                    //     <div class="chatUserNameTextSizeTemplate"></div>
    console.log(newDivParent);
    
    
    disConnectBtn.addEventListener("click", ()=> {
        // socket.disconnect();
        console.log("disconnected nice");
        console.log(metaSocketThings);
        
        socket.emit("tryDisconnect", { roomId: metaSocketThings.inRoom.roomId, userId: metaSocketThings.userId});
    })
})
socket.on("joiningRoom", async(data)=> {
    console.log(data)
    if (!data.joined){
        return;
    }
    if (currentPath.startsWith('/room/')) {
        // window.location.href = "/";  
        window.history.pushState({}, '', '/'); 
    }
    metaSocketThings.inRoom = { status: true, roomId: data.roomId }

    mainBodyDiv.innerHTML = chatAppUI
    const disConnectBtn = document.querySelector(".msgedDisConnectBtn")
    console.log(disConnectBtn);
        console.log(metaSocketThings);
    const newDivParent = document.querySelector(".chatUserNames")
    newDivParent.innerHTML = `${
        data.allPlayers.map(player=>`<div class="chatUserNameTextSizeTemplate">${player}</div>`).join('')
    }`
    
    disConnectBtn.addEventListener("click", ()=> {
        // socket.disconnect();
        console.log("disconnected nice");
        console.log(metaSocketThings);
        
        socket.emit("tryDisconnect", { roomId: metaSocketThings.inRoom.roomId, userId: metaSocketThings.userId});
    })
})
socket.on("connect", ()=> {
    metaSocketThings.userId = socket.id
    console.log(metaSocketThings);
})
const handleDisconnect = async (data)=> {
    // window.location.href = "/"; 
    console.log(data);
    
}
socket.on( "isDisconnected",(data)=>handleDisconnect(data).then(handleHomePage()))