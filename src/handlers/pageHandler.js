const fs = require("fs")
const path = require("path")

function  handlePageRequest(req,res){

    const filePath = path.join(__dirname,"../..","/public/index.html")

    fs.readFile(filePath,function(err,data){
    if(err){
        res.writeHead(404,{'Content-Type': 'text/plain'})
        return  res.end("Error loading page data")

    }
    res.writeHead(200, {'Content-Type': 'text/plain'});
    return  res.end(data)
})
}

module.exports = {
    handlePageRequest
}