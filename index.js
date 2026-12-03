
const http = require('http');
const {handleStaticFiles} = require("./src/handlers/staticHandler")
const {handleApiCall} = require("./src/handlers/apiHandler")
const {handlePageRequest} = require("./src/handlers/pageHandler")
 require("./src/listeners/pageListeners")

const server = http.createServer((req, res) => {


    if(req.url.startsWith('/public/')) {
         handleStaticFiles(req,res)
         return
     }
     else if(req.url.startsWith('/api/')) {
         handleApiCall(req,res)
         return

     }
       if(req.url === '/') {
           handlePageRequest(req,res)
           return
         }
       res.writeHead(200, {'Content-Type': 'text/plain'})
       return res.end("404 Not Found")
})
server.listen(3000,() => {
    console.log('Listening on port 3000');
});