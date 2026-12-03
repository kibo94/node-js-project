const fs = require('fs')
const path = require("path")
const emitter = require("../events/emitter");



const formattedDate = new Date().toISOString();

function  logFile (msg,filePath) {
    const pageSuccessTxtPath =   path.join(__dirname,filePath)
    fs.appendFile(pageSuccessTxtPath, `[${formattedDate}] ${msg}`,(err) => {
        if(err) {
            console.error(err)

        }

    })
}

module.exports = logFile