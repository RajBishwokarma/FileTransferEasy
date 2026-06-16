
// import { io } from "https://socket.io";

// // 2. Initialize your connection safely
// const socket = io(); 


const rootDiv = document.querySelector(".root")
const sendRecLogicUI = document.querySelector(".sendRecLogic")
const sendBtn = document.querySelector(".send")
const receiveBtn = document.querySelector(".receive")
let sendConnectBtn = null
let userNameS = null
let passWordS = null
let otpS = null


console.log(rootDiv);

sendBtn.addEventListener('click', sendUI)
receiveBtn.addEventListener('click', sendUI)

const sendUI = async() => {
    console.log(sendRecLogicUI);
    sendRecLogicUI.innerHTML = `
        <div class="connectUI">
            <div>UserName: <input type="text" class="Susername"></div><div>PassWord: <input type="password" class="Spassword"></div><div>OTP: <input type="number" class="Sotp"></div>
        </div>
        <div class="connectBtn">
            <button class="sendConnect">Connect</button>
        </div>
    ` //nice
    sendConnectBtn = document.querySelector(".sendConnect")
    if (!sendConnectBtn) return;
    sendConnectBtn.addEventListener('click', ()=> {
        
        userNameS = document.querySelector(".Susername")
        passWordS = document.querySelector(".Spassword")
        otpS = document.querySelector(".Sotp")
        console.log(userNameS, passWordS, otpS);
        const grabSendData = {
            usernameS: userNameS.value,
            passWordS: passWordS.value,
            otpS: otpS.value,

        }
        console.log(grabSendData);
        
    })


    
}
const receiveUI = async() => {
    console.log(sendRecLogicUI);
    sendRecLogicUI.innerHTML = `
        <div class="connectUI">
            OTP: <input type="number" class="Sotp"></div>
        </div>
        <div class="connectBtn">
            <button class="sendConnect">Create</button>
        </div>
    ` //nice
    sendConnectBtn = document.querySelector(".sendConnect")
    if (!sendConnectBtn) return;
    sendConnectBtn.addEventListener('click', ()=> {
        
        userNameS = document.querySelector(".Susername")
        passWordS = document.querySelector(".Spassword")
        otpS = document.querySelector(".Sotp")
        console.log(userNameS, passWordS, otpS);
        const grabSendData = {
            usernameS: userNameS.value,
            passWordS: passWordS.value,
            otpS: otpS.value,

        }
        console.log(grabSendData);
        
    })


    
}