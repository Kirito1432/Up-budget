//Server file for backend
import "dotenv/config"
import express from 'express';
import accountsRouter from "./routes/accounts.js"
import transactionsRouter from "./routes/transactions.js"
import syncRouter from "./routes/sync.js"
import dashboardRouter from "./routes/dashboard.js"

//Delcare the port of the server
const port = process.env.PORT ?? 4000

const app = express();

//Parents URL, every URL will be mount of this prefix
const API_PREFIX = "/api/v1"
const api = express.Router()

app.use(express.json());

//Health check 
api.get('/test', (req, res) => { res.json({ ok: true }) });

//Mouting all the routing for transaction, account, sync
api.use("/transactions", transactionsRouter)
api.use("/accounts", accountsRouter)
api.use("/sync", syncRouter)
api.use("/dashboard" , dashboardRouter)

app.use(API_PREFIX, api);

// Any error thrown in a route ends up here. Express 5 forwards errors
// from async handlers automatically, so routes don't need try/catch.
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status ?? 500).json({ error: err.message });
});


app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
});