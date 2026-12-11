# Act 3 — บันทึกผลทดสอบ authentication และ authorization
ชื่อเล่น: เจ๋ง  เลขที่: 31

| กรณีตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ (ผ่าน/ไม่ผ่าน/ยังไม่ได้ตรวจ) |
| --- | --- | --- | --- |
| ไม่มี cookie: products | 401 และ UNAUTHENTICATED | test "rejects a request without a session" ผ่าน | ผ่าน |
| unknown session: products | 401 และ UNAUTHENTICATED | test "rejects an unknown session" ผ่าน | ผ่าน |
| buyer: products | 200 และรายการสินค้าตาม contract | test "allows buyer products but denies admin audit" ผ่าน | ผ่าน |
| buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | test "allows buyer products but denies admin audit" ผ่าน | ผ่าน |
| admin: admin audit | 200 และ data.allowed เป็น true | test "allows the seeded admin session to access admin audit" ผ่าน | ผ่าน |
| bun test | 4 tests ผ่าน | auth.test.ts ผ่าน 4 tests (ทั้งโครงการ 23 pass, 0 fail) | ผ่าน |
| bun run check | คำสั่งสำเร็จ | lint, typecheck และ test สำเร็จ (23 pass, 0 fail) | ผ่าน |
| curl ไม่มี cookie: products | 401 และ UNAUTHENTICATED | 401 {"error":{"code":"UNAUTHENTICATED"}} | ผ่าน |
| curl buyer: products | 200 และรายการสินค้าตาม contract | 200 รายการสินค้า res-201 และ res-202 | ผ่าน |
| curl buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | 403 {"error":{"code":"FORBIDDEN"}} | ผ่าน |
| curl admin: admin audit | 200 และ data.allowed เป็น true | 200 {"data":{"allowed":true}} | ผ่าน |

## Output จริง: bun run check
```
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
bun test v1.4.5 (a7733435c)

test/auth.test.ts:
✓ rejects a request without a session [3.63ms]
✓ rejects an unknown session [0.53ms]
✓ allows buyer resources but denies admin audit [0.43ms]
✓ allows the seeded admin session to access admin audit [0.15ms]

(ตัดผล test ไฟล์อื่นออก)

 23 pass
 0 fail
 37 expect() calls
Ran 23 tests across 5 files. [135.00ms]
```

## Output จริง: curl
```
$ curl -i http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 401 Unauthorized
{"error":{"code":"UNAUTHENTICATED"}}

$ curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 200 OK
{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}

$ curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 403 Forbidden
{"error":{"code":"FORBIDDEN"}}

$ curl -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 200 OK
{"data":{"allowed":true}}
```

## คำอธิบายรายบุคคล
buyer ได้ 200 ตอนดูสินค้า เพราะระบบรู้จัก session และ buyer มีสิทธิ์ดู
แต่ได้ 403 ตอนดู admin audit เพราะรู้ว่าเป็น buyer ซึ่งไม่มีสิทธิ์เข้าถึง

test ที่ใช้ handle(Request) ทดสอบแค่ภายในโปรแกรม ยังยืนยันไม่ได้ว่า
server เปิด port อยู่ จึงต้องใช้ curl ยิงไปที่ server จริงอีกครั้ง