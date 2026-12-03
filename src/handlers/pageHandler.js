const fs = require("fs")
const path = require("path")
const emitter = require("../events/emitter")




function  handlePageRequest(req,res){

    const filePath = path.join(__dirname,"../..","/public/index.html")

    fs.readFile(filePath,function(err,data){

    if(err){
        res.writeHead(404,{'Content-Type': 'text/plain'})
        emitter.emit("page:fail")
        return  res.end("Error loading page data")

    }
    emitter.emit("page:success")
    res.writeHead(200, {'Content-Type': 'text/plain'});
    return  res.end(data)
})
}

module.exports = {
    handlePageRequest
}