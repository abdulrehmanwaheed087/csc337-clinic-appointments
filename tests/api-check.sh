#!/usr/bin/env bash
# Exercises every API endpoint against a running app. Usage: tests/api-check.sh [BASE_URL]
# It creates one appointment and moves it to COMPLETED.
set -u
B=${1:-http://localhost:3000}; fail=0
check() { # name expected-status curl-args...
  local name=$1 want=$2; shift 2
  local got; got=$(curl -s -o /tmp/api-body -w '%{http_code}' "$@")
  if [ "$got" = "$want" ]; then echo "PASS $got $name"; else echo "FAIL $got (expected $want) $name: $(head -c 200 /tmp/api-body)"; fail=1; fi
}
json() { node -pe "JSON.parse(require('fs').readFileSync(0,'utf8'))$1"; }
login() { curl -s "$B/api/v1/auth/login" -H 'content-type: application/json' -d "{\"username\":\"$1\",\"password\":\"pass1234\"}" | json .accessToken; }
J='content-type: application/json'
check "health" 200 "$B/api/health"
check "login: correct password" 200 "$B/api/v1/auth/login" -H "$J" -d '{"username":"student1","password":"pass1234"}'
check "login: wrong password" 401 "$B/api/v1/auth/login" -H "$J" -d '{"username":"student1","password":"wrong"}'
check "login: empty body" 422 "$B/api/v1/auth/login" -H "$J" -d '{}'
S="authorization: Bearer $(login student1)"; T="authorization: Bearer $(login staff1)"
check "resources: page, limit and q" 200 "$B/api/v1/resources?page=1&limit=5&q=dental"
check "resources: invalid page" 422 "$B/api/v1/resources?page=0"
SLOT=$(curl -s "$B/api/v1/resources?availability=AVAILABLE&limit=1" | json .data[0].id)
check "resource details" 200 "$B/api/v1/resources/$SLOT"
check "resource details: unknown id" 404 "$B/api/v1/resources/nope"
check "unknown slot page shows the 404 page" 404 "$B/resources/nope"
P="$B/api/v1/bookings"; D="{\"clinicSlotId\":\"$SLOT\"}"
check "book: no token" 401 "$P" -H "$J" -d "$D"
check "book: staff account" 403 "$P" -H "$J" -H "$T" -d "$D"
check "book: missing slot" 422 "$P" -H "$J" -H "$S" -d '{}'
check "book: unknown slot" 404 "$P" -H "$J" -H "$S" -d '{"clinicSlotId":"nope"}'
codes=$(for _ in 1 2 3 4 5 6 7 8; do curl -s -o /dev/null -w '%{http_code}\n' "$P" -H "$J" -H "$S" -d "$D" & done | sort | uniq -c | xargs)
if [ "$codes" = "1 201 7 409" ]; then echo "PASS 8 simultaneous bookings: one 201, seven 409"; else echo "FAIL simultaneous bookings: $codes"; fail=1; fi
check "mine: student" 200 "$P/mine" -H "$S"
ID=$(curl -s "$P/mine" -H "$S" | json ".data.find(a=>a.clinicSlot.id==='$SLOT').id")
check "mine: staff account" 403 "$P/mine" -H "$T"
check "status: student account" 403 -X PATCH "$P/$ID/status" -H "$J" -H "$S" -d '{"status":"CONFIRMED"}'
check "status: unknown value" 422 -X PATCH "$P/$ID/status" -H "$J" -H "$T" -d '{"status":"X"}'
check "status: skip a step" 409 -X PATCH "$P/$ID/status" -H "$J" -H "$T" -d '{"status":"COMPLETED"}'
check "status: confirm" 200 -X PATCH "$P/$ID/status" -H "$J" -H "$T" -d '{"status":"CONFIRMED"}'
check "status: move back" 409 -X PATCH "$P/$ID/status" -H "$J" -H "$T" -d '{"status":"PENDING"}'
check "status: complete" 200 -X PATCH "$P/$ID/status" -H "$J" -H "$T" -d '{"status":"COMPLETED"}'
check "dashboard: logged out" 307 "$B/dashboard"
check "staff page: logged out" 307 "$B/staff"
exit $fail
