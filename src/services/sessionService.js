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

module.exports = { sessions, createSession ,getSession, saveSession}