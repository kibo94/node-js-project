
const path = require("node:path");
const ejs = require("ejs");
const emitter = require("../events/emitter");

const viewsPath = path.join(__dirname, "../..", "views");

async function renderPage(res, page, data = {}) {
    try {
        const pagePath = path.join(viewsPath, "pages", `${page}.ejs`);
        const html = await ejs.renderFile(pagePath, data);
        const layoutPath = path.join(viewsPath, "layout.ejs");

        const finalHtml = await ejs.renderFile(layoutPath, {
            body: html
        });
        emitter.emit("page:success");
        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        return res.end(finalHtml);

    } catch (error) {
        emitter.emit("page:fail");

        res.writeHead(500, {
            "Content-Type": "text/plain"
        });

        return res.end("Error loading page");
    }
}

module.exports = {renderPage};
