function   redirect(res) {
        res.writeHead(302, { Location: "/login" });
        return res.end();
}

module.exports = {redirect}