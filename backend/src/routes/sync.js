//Route for frontend with Sync functionality

import {Router} from "express"
import {runSync} from "../services/sync.js"
import {prisma} from "../lib/prisma.js"

const router = Router()

//Route to execute the sync
router.post("/" , async (req , res) => {
    res.json(await runSync({full: req.body?.full === "1"}))
})

//Route to get the status of the sync. syncState table only have 1 row that have {id : 1}
router.get("/status", async (req, res) => {
    res.json(await prisma.syncState.findUnique({where : {id : 1}}))
})

export default router