const emitter = require("../events/emitter")
const logFile=  require("../helpers/logHelper")


    emitter.on("page:success", () => {
        logFile("uspesno ucitana stranica ","../../storage/pageLoadSuccess.txt")

    })

    emitter.on("page:fail", () => {
        logFile("greska sa ucitavanjem stranice","../../storage/pageLoadFail.txt")

    })




