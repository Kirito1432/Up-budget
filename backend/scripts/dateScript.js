import {toLocaleDate, today, currentMonth, monthRange, addMonths} from "../src/lib/date.js"


console.log("Testing toLocaleDate() method: ",toLocaleDate("2026-10-05T23:06:15+11:00"))
console.log("Testing today() method: ",today())
console.log("Testing currentMonth() method: ",currentMonth())

console.log("Testing monthRange() method: ",monthRange("2026-08"))

console.log("Testing addMonths() method: ", addMonths("2026-09", -6))