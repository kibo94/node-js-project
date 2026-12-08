
const http = require('http');
const {handleStaticFiles} = require("./src/handlers/staticHandler")
const {handleApiCall} = require("./src/handlers/apiHandler")
const {renderPage} = require("./src/handlers/pageHandler")
 require("./src/listeners/pageListeners")
const {getAllProducts, fetchSingleProduct} = require("./src/services/productService");
const { sessions,createSession,getSession} = require("./src/services/sessionService.js")


const server = http.createServer(async  (req, res) => {

 const userSession = getSession(req)
    console.log(userSession,1)
const products = await getAllProducts();
    if(req.url.startsWith('/public/')) {
         handleStaticFiles(req,res)
         return
     }
     else if(req.url.startsWith('/api/')) {
          await handleApiCall(req,res)
         return

     }


       if(req.url === '/') {
           await  renderPage(res,"home",{
               name: "Bojan",
               user:userSession,
               products
           })
           return
         }
     else if(req.url === "/register") {
           await  renderPage(res,"register",{})
           return
       }
       else if(req.url === "/login") {
           await  renderPage(res,"login",{})
           return
       }

       else if(req.url === '/about') {
           await  renderPage(res,"about",{})
        return
    }
    const productsMatch = req.url.match(/^\/product\/([\w-]+)$/)  ;
if(productsMatch) {

    const slug = productsMatch[1]
    const product= await  fetchSingleProduct(slug)

    if(product) {
        await  renderPage(res,"product",{product})
        return
    }
}

       res.writeHead(200, {'Content-Type': 'text/plain'})
       return res.end("404 Not Found")
})
server.listen(3000,() => {
    console.log('Listening on port 3000');
});