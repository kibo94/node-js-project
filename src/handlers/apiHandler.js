const querystring = require("node:querystring");
const {createUser, getUserByEmail, userExists, getUserPassword} = require("../services/userService");
const bcrypt = require("bcrypt");
const { createSession} = require("../services/sessionService")

async  function    handleApiCall(req,res){
    const urlMatch = req.url.match(/^\/api\/([\w-]+)$/)  ;

    if(urlMatch[1] === "register" && req.method === "POST"){

        let body = ""
        req.on('data',data=>{
            body+=data.toString()
        })

        req.on('end',async  ()=>{
            const formData=querystring.parse(body)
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
                res.writeHead(200, {'Content-Type': 'application/json'})
            return res.end(JSON.stringify({success:true,message:"Created new user"}))
        })
        return

    }

    else if(urlMatch[1] === "login" && req.method === "POST"){
        let body = ""
        req.on('data',data=>{
            body+=data.toString()
        })

        req.on('end',async  ()=>{
            const formData=querystring.parse(body)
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
            res.writeHead(200, {'Content-Type': 'application/json'})
            return res.end(JSON.stringify({success:true,message:"Login successful"}))


        })
        return

    }


    const response = {success:true};
    const data = JSON.stringify(response)

    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(data)
}

module.exports = {
    handleApiCall
}