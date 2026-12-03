const fs = require("fs")
 const path = require("path")

const IMG_TYPES = ['jpg', 'jpeg',"gif","webp","png"];

function handleStaticFiles (req,res) {
    const filePath = path.join(__dirname,"../..",req.url)

    if(req.url.includes("/img")) {
        const extension = path.extname(req.url).toLowerCase().replace(".","")

        if(!IMG_TYPES.includes(extension)){
            throw  new Error("Image types not supported"
            )
        }
        handeFileLoad(res,filePath,extension)
    }
    else if(req.url.includes("/js")) {

        handeFileLoad(res,filePath)

    }
    else if(req.url.includes("/css"))
    {
        handeFileLoad(res,filePath)
    }
    else {
        throw new Error("You dont have premission to load this folder")
    }
    return true
}

function  handeFileLoad (res,filePath,extension =false ) {

    fs.readFile(filePath, extension === "" ? "utf8" : ""  , (err, data) => {
        if(err) {
            res.writeHead(500, {'Content-Type': 'text/plain'});
            return  res.end("File not found");
        }
        const imgExtension = extension && IMG_TYPES.find(img => img === extension );
        const contentType = imgExtension ? `image/${imgExtension}` : filePath.endsWith(".js") ? "application/javascript" : "text/css";
        res.writeHead(200, {'Content-Type': contentType});
        res.end(data)
    })

}
module.exports = {
    handleStaticFiles

}