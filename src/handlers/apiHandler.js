const {createUser, getUserByEmail, userExists} = require("../services/userService");
const bcrypt = require("bcrypt");
const { createSession, getSession, deleteSession, addToCart} = require("../services/sessionService")
const {getAllProducts,orderByPrice} = require("../services/productService");
const {hanndleSuccessResponse} = require("../helpers/apiResponseHandler");
const {createOrder, createOrderItem, fetchOrdersByUserId} = require("../services/orderService");
const {URL} = require("url");

async  function    handleApiCall(req,res){
    // const urlMatch = req.url.match(/^\/api\/([\w-]+)$/)  ;
    const { pathname } = new URL(req.url, `http://${req.headers.host}`);
    const urlMatch = pathname.match(/^\/api\/([^/]+)\/?$/);
    const userSession = getSession(req)
    console.log(urlMatch)
    if(urlMatch[1] === "register" && req.method === "POST"){
        let body = ""
        req.on('data',data=>{
            body+=data.toString()
        })

        req.on('end',async  ()=>{
            const formData= JSON.parse(body)
            const {name,email,password,confirmPassword,terms} = formData;
            const errors = []

            if(  name.length < 5) {
                errors.push('Min name is 5')

            }
            if(  password.length < 3) {
                errors.push(`Password min is 3`)

            }
            if( confirmPassword.length < 3) {
                errors.push(`Password min is 3`)

            }

            if(!email || !email.includes("@")) {
                errors.push(`Not a valid email address`)

            }
            if(password && confirmPassword) {
                if(  password !== confirmPassword) {
                    errors.push(`Password not match`)

                }
            }

            if(terms !== "accepted") {
                errors.push(`Terms must be accepted`)
            }

            if( errors.length === 0 && await  userExists(email)){
                errors.push(`User already exists`)

            }

                if(errors.length > 0) {
                    res.writeHead(400, {'Content-Type': 'application/json'})
                 return res.end(JSON.stringify(errors))
                }

            const cryptedPassword = await bcrypt.hash(password,10)
            const userId=  await  createUser(name,email,cryptedPassword);
            const  sessionId = createSession(userId)

            res.setHeader("Set-Cookie",`sid=${sessionId};HttpOnly;Path=/`)

            hanndleSuccessResponse(res)

            res.end();
        })
        return

    }

    else if(urlMatch[1] === "login" && req.method === "POST"){
        let body = ""
        req.on('data',data=>{
            body+=data.toString()
        })

        req.on('end',async  ()=>{
            const formData=  JSON.parse(body)
            const {email,password} = formData;

            const errors = []
            if(!email || !email.includes("@")) {
                errors.push(`Not a valid email address`)

            }

            if(  password.length < 3) {
                errors.push(`Password min is 3`)

            }

            if(errors.length > 0) {
                res.writeHead(400, {'Content-Type': 'application/json'})
                return res.end(JSON.stringify(errors))
            }
            const user = await  getUserByEmail(email)


            if(!user){
                res.writeHead(400, {'Content-Type': 'application/json'})
                return res.end(JSON.stringify({success:false,message:"User not found"}))
            }

            const passwordMatch = await  bcrypt.compare(password,user.password)
            if(!passwordMatch){
                res.writeHead(400, {'Content-Type': 'application/json'})
                return res.end(JSON.stringify({success:false,message:"Password not match"}))
            }
            const  sessionId = createSession(user.id)

            res.setHeader("Set-Cookie",`sid=${sessionId};HttpOnly;Path=/`)
            hanndleSuccessResponse(res)

        })
        return

    }
    else if(urlMatch[1] === "logout" && req.method === "GET"){
        if(userSession) {
            const cookie = deleteSession(userSession.userId)
            res.setHeader("Set-Cookie",cookie)
            res.writeHead(303, {
                Location: "/"
            });

            res.end();

        }
        return
    }
    else if(urlMatch[1] === "add-to-cart" && req.method === "POST"){
        let body = ""

        req.on('data',data=>{
            body+=data.toString()
        })
        req.on('end',async  ()=>{
            const formData = JSON.parse(body)
            addToCart(+formData.productId,userSession.userId)
            hanndleSuccessResponse(res,{success:true})

        })
        return

    }
    else if(urlMatch[1] === "products" && req.method === "GET"){
        const products = await  getAllProducts()
        hanndleSuccessResponse(res,products)
        return
    }
    else if (urlMatch[1] === "filterByPrice" && req.method === "GET") {
        const { searchParams } = new URL(req.url, `http://localhost:3000`);
        const order = searchParams.get("order")?.trim();

        const products = order ? await orderByPrice(order) : [];
        console.log(products)
        hanndleSuccessResponse(res, products);
        return;
    }

    else if(urlMatch[1] === "order-history" && req.method === "GET"){
        const products = await  fetchOrdersByUserId(userSession.userId)
        hanndleSuccessResponse(res,products)
        return
    }
    else if(urlMatch[1] === "finish-shoping" && req.method === "POST"){
        let body = ""

        req.on('data',data=>{
            body+=data.toString()
        })
        req.on('end',async  ()=>{
            // const formData = querystring.parse(body) kada radim sa server fetch
            const formData = JSON.parse(body)  // kada primamo sa frontenda
            const {userId,products} = formData;
            if(products && products.length > 0){
               const id =  await  createOrder(userId)
                products.forEach( async  (product) =>{
                    await createOrderItem( {orderId:id,productId:product.id,price:product.price})
                })
                hanndleSuccessResponse(res,{success:true})
                return

            }
            hanndleSuccessResponse(res,{success:true})

        })
        return
    }
    const response = {success:true};

    hanndleSuccessResponse(res,response)
}

module.exports = {
    handleApiCall
}