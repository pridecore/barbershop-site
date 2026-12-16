import assert from "node:assert/strict";
import { slotStarts } from "./slots";
import { kyivToUtc } from "./time";

const date = "2030-06-10", at = (t: string) => kyivToUtc(date, t);
const base = { date, open: "10:00", close: "12:00", duration: 60, now: 0 };

assert.equal(slotStarts({ ...base, busy: [] }).length, 3, "10:00 10:30 11:00");
assert.deepEqual(slotStarts({ ...base, busy: [{ s: at("10:00"), e: at("11:00") }] }), [at("11:00")], "зайнятий слот і перекриття прибрані");
assert.equal(slotStarts({ ...base, busy: [{ s: at("10:30"), e: at("11:30") }] }).length, 0, "перекриття по краях");
assert.equal(slotStarts({ ...base, duration: 150, busy: [] }).length, 0, "послуга довша за робочий день");
assert.deepEqual(slotStarts({ ...base, busy: [], now: at("10:15") }), [at("11:30")].filter(() => false), "минулі слоти + запас 60 хв");
assert.equal(kyivToUtc("2030-01-10", "10:00"), Date.UTC(2030, 0, 10, 8, 0), "зима UTC+2");
assert.equal(kyivToUtc("2030-07-10", "10:00"), Date.UTC(2030, 6, 10, 7, 0), "літо UTC+3");
console.log("slots ok");
