//Route for frontend with accounts functionality

import {Router} from "express"
import {prisma} from "../lib/prisma.js"

const router = Router()

//Route to get all the accounts order from A - Z in displayName
router.get("/", async (req, res) => {
    res.json(await prisma.account.findMany({orderBy: {displayName: "asc"}}))
})

export default router