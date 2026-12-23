
const path = require("node:path");
const ejs = require("ejs");
const emitter = require("../events/emitter");
const {getSession} = require("../services/sessionService");
const {redirect} = require("../helpers/redirect");

const viewsPath = path.join(__dirname, "../..", "views");


async function renderPage(req,res, page, data = {}) {
    const userSession = getSession(req)


    try {
        const pagePath = path.join(viewsPath, "pages", `${page}.ejs`);
        const layoutPath = path.join(viewsPath, "layout.ejs");
         await ejs.renderFile(pagePath, {...data,user:userSession} , async  (err,html ) => {

        if(err) {
            res.writeHead(500,{"Content-Type":"text/plain"});
            emitter.emit("page:fail");
            return  res.end("Error loading file")
        }
             const finalHtml =  await  ejs.renderFile(layoutPath, {
                 body: html,
                 userSession

             });
             emitter.emit("page:success");
             res.writeHead(200, {
                 "Content-Type": "text/html"
             });

             return res.end(finalHtml);
        });


    } catch (error) {

        emitter.emit("page:fail");

        res.writeHead(500, {
            "Content-Type": "text/plain"
        });

        return res.end("Error loading page");
    }
}

module.exports = {renderPage};
