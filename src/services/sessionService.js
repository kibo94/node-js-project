const crypto = require('crypto')
const fs = require('fs')


const SESSION_FILE = "./data/sessions.json";

function loadSessions() {
    try {
        return JSON.parse(fs.readFileSync(SESSION_FILE,"utf8"));
    }
    catch (e) {
        return {};
    }
}
function saveSession(sessions) {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2));
}


const sessions  = loadSessions();

function  createSession (userId) {
    const sessionId = crypto.randomUUID()
    sessions[sessionId] = {userId,createdAt: Date.now()}
    saveSession(sessions);
    return sessionId
}

function  getSession (req) {

    const cookie = req.headers.cookie || ""
    const match  = cookie.match(/sid=([^;]+)/)
    if(!match)  return null
    return  sessions[match[1]] || null

}
function  deleteSession (userId) {

    for(let sessionId in sessions){
        if( sessions[sessionId].userId === userId){
            delete sessions[sessionId];
        }
        break
    }
    return "sid=;HttpOnly;Path=/;Max-Age=0";
}

function  addToCart (productId,userId) {
    const session = Object.values(sessions).find(s => s.userId === userId);
    if(!session){
        return false
    }
    if(!Array.isArray(session.shopingCart)) {
        session.shopingCart = []
    }
    session.shopingCart.push(productId)
    saveSession(sessions);

    // const productItem = {id:productId,quantity:1};
    // let sessionId = ""
    // for(let sid in sessions){
    //     if( sessions[sid].userId === userId){
    //         sessionId = sid
    //     }
    //     break
    // }
    // if(!sessionId){
    //     return false
    // }
    // const cart = sessions[sessionId].cart || [];
    //
    // const prdIndex = cart.findIndex(cartItem => cartItem.id === productId);
    // if(prdIndex > -1){
    //     cart[prdIndex].quantity = cart[prdIndex].quantity + 1;
    // }
    // else {
    //     cart.push(productItem)
    // }
    // sessions[sessionId].cart = cart;
    // saveSession(sessions);
}

module.exports = { sessions, createSession ,getSession, saveSession,deleteSession,addToCart}