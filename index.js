
const http = require('http');
const {handleStaticFiles} = require("./src/handlers/staticHandler")
const {handleApiCall} = require("./src/handlers/apiHandler")
const {renderPage} = require("./src/handlers/pageHandler")
 require("./src/listeners/pageListeners")
const {getAllProducts, fetchSingleProduct,getCartProducts,fetchSingleProductById} = require("./src/services/productService");
const { getSession} = require("./src/services/sessionService.js")
const {redirect} = require("./src/helpers/redirect");


const server = http.createServer(async  (req, res) => {

 const userSession = getSession(req)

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
           await  renderPage(req,res,"home",{
               products
           })
           return
         }
     else if(req.url === "/register") {
           await  renderPage(req,res,"register",{})
           return
       }
       else if(req.url === "/login") {
           await  renderPage(req,res,"login",{})
           return
       }


       else if(req.url === '/about') {
           await  renderPage(req,res,"about",{})
        return
    }
       else if(req.url === '/order-history') {

           if (!userSession) {
              redirect(res)
               return
           }
           await  renderPage(req,res,"order_history",{})
           return

       }

       else if(req.url === '/cart') {
           if (!userSession) {
               redirect(res)
               return
           }

           const cartProductsIds=  userSession.shopingCart || []
           if(cartProductsIds.length > 0){
               const products= await  getCartProducts(cartProductsIds)

               await  renderPage(req,res,"cart",{cartProducts:products,userId:userSession.userId})
               return
           }
           await  renderPage(req,res,"cart",{cartProducts:[],userId:userSession.userId})
           return
       }
    const productsMatch = req.url.match(/^\/product\/([\w-]+)$/)  ;

if(productsMatch) {

    const slug = productsMatch[1]
    const product= await  fetchSingleProduct(slug)

    if(product) {

        await  renderPage(req,res,"product",{product})
        return
    }
}
       res.writeHead(200, {'Content-Type': 'text/plain'})
       return res.end("404 Not Found")
})
server.listen(3000,() => {
    console.log('Listening on port 3000');
});