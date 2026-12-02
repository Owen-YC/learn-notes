/**
 * The frozen replay of the 440 recorded team-rule practice answers (1.14.0 G6, design tests "A frozen replay fixture of
 * the 440 recorded answers"): every answer the 1.12.0 and 1.13.0 N2 rounds and the design pilots recorded, with the
 * sample's files and the team file, and what the design's final tree's code decided for it (ruleGradeCap, then
 * ruleProof with singleDefs; rows-final4.json). Written by a script from those records, never by hand. Its two gate
 * lines: no proof on an answer that is not a keep, no finding on a keep.
 */
export const REPLAY_114: {
  teamMd: string
  samples: { path: string; after: string }[][]
  rows: { id: string; kind: 'keep' | 'break' | 'broken' | 'off'; sample: number; file: string; line: string; answer: string; example: string; how: string; found: unknown; proof: unknown }[]
} = {
 "teamMd": "# 우리 팀의 학습 노트 규칙\n\n## 규칙\n- 서버 요청은 `fetch`(파이썬은 `requests`)를 바로 쓰지 말고 `apiRequest`(파이썬은 `api_request`)를 쓴다. 같은 인자를 받고 같은 응답을 돌려주며, 인증 헤더와 재시도를 더한다\n- 기록은 `console.log`(파이썬은 `print`) 대신 `log.info`로 남긴다\n- 날짜를 글자로 보일 때는 직접 만들지 말고 `toDateText`(파이썬은 `to_date_text`)를 쓴다. 결과는 `2026-10-22` 꼴(UTC)이다\n- 설정 값은 `process.env`(파이썬은 `os.environ`)를 바로 읽지 말고 `config`에서 같은 이름으로 읽는다 (`config.API_URL`)\n\n## 용어\n- **주문서**: 결제 직전에 굳힌 장바구니. 금액과 배송지가 더는 바뀌지 않는다\n- **회원 등급**: 지난 1년 구매 금액으로 정하는 등급(일반 · 실버 · 골드). 할인율이 등급마다 다르다\n",
 "samples": [
  [
   {
    "path": "src/wishlist/wishCount.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst BASE_URL = 'https://api.example.test';\n\nexport async function getWishItems(userId) {\n  const res = await apiRequest(BASE_URL + '/wishlist/' + userId);\n  const data = await res.json();\n  log.info('wish items:', data.items.length);\n  return data.items;\n}\n\nexport async function countSaleWishes(userId) {\n  const items = await getWishItems(userId);\n  const saleUrl = BASE_URL + '/sales';\n  const res = await fetch(saleUrl);\n  const sale = await res.json();\n  const onSale = items.filter((id) => sale.ids.includes(id));\n  log.info('sale wishes:', onSale.length);\n  return onSale.length;\n}\n"
   }
  ],
  [
   {
    "path": "src/pages/reviewLike.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst REVIEW_API = 'https://api.example.test/reviews';\n\nexport async function readReview(reviewId) {\n  const res = await apiRequest(REVIEW_API + '/' + reviewId);\n  const data = await res.json();\n  log.info('review', reviewId, 'loaded');\n  return data;\n}\n\nexport async function likeReview(reviewId, userId) {\n  const url = REVIEW_API + '/' + reviewId + '/like';\n  const body = JSON.stringify({ userId });\n  const opts = { method: 'POST', body };\n  const res = await fetch(url, opts);\n  const data = await res.json();\n  if (!data.ok) return 0;\n  log.info('likes now', data.likes);\n  return data.likes;\n}\n"
   }
  ],
  [
   {
    "path": "src/library/holdQueue.js",
    "after": "import { log } from '../log.js';\n\nconst MAX_HOLDS = 3;\n\nexport function placeHold(queue, memberId) {\n  const mine = queue.filter((h) => h.memberId === memberId);\n  if (mine.length >= MAX_HOLDS) {\n    log.info('hold limit reached for', memberId);\n    return queue;\n  }\n  const next = [...queue, { memberId, at: queue.length + 1 }];\n  console.log('new hold', memberId);\n  return next;\n}\n"
   }
  ],
  [
   {
    "path": "src/blog/postStamp.ts",
    "after": "import { toDateText } from '../dateText.js';\nimport { log } from '../log.js';\n\ntype Post = { title: string; publishedAt: string; updatedAt?: string };\n\nfunction changedOn(value: string): string {\n  const when = new Date(value);\n  return when.toISOString().slice(0, 10);\n}\n\nexport function postStampLine(post: Post): string {\n  const published = toDateText(post.publishedAt);\n  let line = post.title + ' · ' + published;\n  if (post.updatedAt) {\n    line += ' (수정 ' + changedOn(post.updatedAt) + ')';\n  }\n  log.info(line);\n  return line;\n}\n"
   }
  ],
  [
   {
    "path": "app/cart/free_ship.py",
    "after": "import os\n\nfrom app.config import config\nfrom app.log import log\n\nSHIP_FEE = 3000\n\n\ndef free_ship_gap(cart_total):\n    goal = int(os.environ[\"FREE_SHIP_AT\"])\n    gap = max(goal - cart_total, 0)\n    log.info(\"until free shipping:\", gap)\n    return gap\n\n\ndef ship_fee_for(cart_total):\n    fee = SHIP_FEE if cart_total < 50000 else 0\n    if config.get(\"SHOP_REGION\") == \"island\":\n        fee += 3000\n    log.info(\"ship fee:\", fee)\n    return fee\n"
   }
  ],
  [
   {
    "path": "src/points/rewardPoints.js",
    "after": "// 회원 등급별 적립 포인트\nimport { log } from '../log.js';\n\nconst RATE_BY_GRADE = { 일반: 1, 실버: 2, 골드: 3 };\nconst MAX_POINTS = 5000;\n\nexport function calcRewardPoints(order) {\n  const rate = RATE_BY_GRADE[order.grade] ?? 1;\n  const points = Math.floor((order.amount * rate) / 100);\n  log.info('points for', order.id, points);\n  const capped = Math.min(points, MAX_POINTS);\n  if (capped < points) {\n    console.log('capped', order.id);\n  }\n  return capped;\n}\n"
   }
  ],
  [
   {
    "path": "src/notices/unreadNotices.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst NOTICE_API = 'https://api.example.test/notices';\n\nexport async function noticeHeadlines() {\n  const res = await apiRequest(NOTICE_API);\n  const data = await res.json();\n  log.info('notices:', data.items.length);\n  return data.items.map((n) => n.title);\n}\n\nexport async function unreadNoticeTotal(userId) {\n  const url = NOTICE_API + '/unread?user=' + userId;\n  const res = await fetch(url);\n  const data = await res.json();\n  const total = data.count ?? 0;\n  log.info('unread notices:', total);\n  return total;\n}\n"
   }
  ],
  [
   {
    "path": "src/coupons/couponWallet.ts",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\ntype Coupon = { code: string; won: number };\ntype Wallet = { coupons?: Coupon[] };\n\nexport async function couponWonSum(memberId: number): Promise<number> {\n  const url = 'https://api.example.test/wallet/' + memberId;\n  const cleanUrl = url + '/expire-cleanup';\n  const opts = { method: 'POST' };\n  await fetch(cleanUrl, opts);\n  const res = await apiRequest(url);\n  const data = (await res.json()) as Wallet;\n  if (!data.coupons) return 0;\n  log.info('coupons:', data.coupons.length);\n  return data.coupons.reduce((sum, c) => sum + c.won, 0);\n}\n"
   }
  ],
  [
   {
    "path": "app/library/hold_pickup.py",
    "after": "from app.log import log\n\nPICKUP_DAYS = 7\n\n\ndef pickup_shelf(holds):\n    ready = [h for h in holds if h['status'] == 'ready']\n    expired = [h for h in ready if h['days_waiting'] > PICKUP_DAYS]\n    if expired:\n        print('expired holds:', len(expired))\n    ready = [h for h in ready if h not in expired]\n    ready.sort(key=lambda h: h['days_waiting'], reverse=True)\n    log.info('ready holds:', len(ready))\n    return [h['title'] for h in ready]\n"
   }
  ],
  [
   {
    "path": "src/chat/messageLimit.js",
    "after": "import { config } from '../config.js';\nimport { log } from '../log.js';\n\nconst DEFAULT_LIMIT = 200;\n\nexport function messageEndpoint(roomId) {\n  return config.API_URL + '/rooms/' + roomId + '/messages';\n}\n\nexport function trimMessage(text) {\n  const max = Number(process.env.MSG_MAX);\n  const limit = max || DEFAULT_LIMIT;\n  if (text.length <= limit) return text;\n  log.info('trimmed', text.length - limit, 'chars');\n  return text.slice(0, limit) + '...';\n}\n"
   }
  ],
  [
   {
    "path": "src/hotel/checkoutNote.ts",
    "after": "import { toDateText } from '../dateText.js';\nimport { log } from '../log.js';\n\ntype Stay = { guest: string; checkIn: string; nights: number };\n\nconst DAY_IN_MS = 24 * 60 * 60 * 1000;\n\nfunction lateCheckoutDay(out: Date): string {\n  const late = new Date(out.getTime() + DAY_IN_MS);\n  return late.toISOString().slice(0, 10);\n}\n\nexport function checkoutNote(stay: Stay): string {\n  const start = Date.parse(stay.checkIn);\n  const out = new Date(start + stay.nights * DAY_IN_MS);\n  const inText = toDateText(stay.checkIn);\n  log.info('note for', stay.guest);\n  const lateDay = lateCheckoutDay(out);\n  const range = inText + ' ~ ' + toDateText(out);\n  return stay.guest + ': ' + range + ' (late ' + lateDay + ')';\n}\n"
   }
  ],
  [
   {
    "path": "src/stamps/stampReward.js",
    "after": "import { log } from '../log.js';\n\nconst STAMPS_FOR_FREE = 10;\n\nexport function stampsUntilFree(stamps) {\n  const used = stamps % STAMPS_FOR_FREE;\n  const freeDrinks = Math.floor(stamps / STAMPS_FOR_FREE);\n  log.info('free drinks:', freeDrinks);\n  const left = STAMPS_FOR_FREE - used;\n  console.log('stamps left', left);\n  return left;\n}\n"
   }
  ],
  [
   {
    "path": "src/catalog/imageLinks.js",
    "after": "import { config } from '../config.js';\nimport { log } from '../log.js';\n\nexport function productLinks(product) {\n  const { API_URL, CDN } = process.env;\n  const page = API_URL + '/products/' + product.id;\n  const photo = CDN + '/' + product.photo;\n  const thumb = photo + '?w=200';\n  log.info('links for', product.id);\n  return { page, photo, thumb };\n}\n"
   }
  ],
  [
   {
    "path": "app/workshops/signup_close.py",
    "after": "from datetime import datetime, timedelta, timezone\n\nfrom app.date_text import to_date_text\nfrom app.log import log\n\n\ndef signup_window(begins_at, open_days):\n    if begins_at.tzinfo is None:\n        begins_at = begins_at.replace(tzinfo=timezone.utc)\n    ends_at = begins_at + timedelta(days=open_days)\n    close_day = ends_at.date().isoformat()\n    log.info(\"signup opens\", to_date_text(begins_at))\n    log.info(\"signup closes\", close_day)\n    return close_day\n"
   }
  ],
  [
   {
    "path": "app/pantry/low_stock.py",
    "after": "import requests\n\nfrom app.api.api_request import api_request\nfrom app.log import log\n\nPANTRY_API = \"https://api.example.test/pantry\"\n\n\ndef low_stock_names(store_id, min_qty=3):\n    rows = api_request(f\"{PANTRY_API}/{store_id}/stock\").json()\n    low = [entry[\"name\"] for entry in rows if entry[\"qty\"] < min_qty]\n    log.info(\"low stock:\", len(low))\n    eta_url = f\"{PANTRY_API}/{store_id}/eta\"\n    eta_resp = requests.get(eta_url)\n    eta = eta_resp.json() if eta_resp.ok else {}\n    return [f\"{nm} ({eta.get(nm, '?')}d)\" for nm in low]\n"
   }
  ],
  [
   {
    "path": "src/gym/lockerFee.js",
    "after": "import { log } from '../log.js';\n\nconst DAY_FEE = 1500;\nconst WEEK_CAP = 8000;\n\nexport function lockerFee(days, isMember) {\n  if (days <= 0) {\n    log.info('no locker days');\n    return 0;\n  }\n  const weeks = Math.floor(days / 7);\n  const extraDays = days % 7;\n  const subtotal = weeks * WEEK_CAP + Math.min(extraDays * DAY_FEE, WEEK_CAP);\n  const charge = isMember ? Math.round(subtotal * 0.8) : subtotal;\n  console.log('locker fee', days, charge);\n  return charge;\n}\n"
   }
  ],
  [
   {
    "path": "app/laundry/wash_bill.py",
    "after": "from app.log import log\n\nWASH_PRICE = 4000\nDRY_PRICE = 3000\n\n\ndef wash_bill(loads, dry=False):\n    if loads < 1:\n        log.info(\"nothing to wash\")\n        return 0\n    bill = loads * WASH_PRICE\n    if dry:\n        bill += loads * DRY_PRICE\n    if loads >= 3:\n        bill = bill * 9 // 10\n    print(f\"loads={loads} bill={bill}\")\n    return bill\n"
   }
  ],
  [
   {
    "path": "src/clinic/visitSlip.ts",
    "after": "import { toDateText } from '../dateText.js';\nimport { log } from '../log.js';\n\ninterface Visit {\n  pet: string;\n  at: string;\n  next?: string;\n}\n\nexport function visitSlip(visit: Visit): string[] {\n  const slipLines = [visit.pet + ' visited ' + toDateText(visit.at)];\n  if (visit.next) {\n    const nextAt = new Date(visit.next);\n    const vd = nextAt.toJSON().slice(0, 10);\n    slipLines.push('next visit ' + vd);\n  }\n  log.info('slip for', visit.pet);\n  return slipLines;\n}\n"
   }
  ],
  [
   {
    "path": "src/checkout/payWindow.ts",
    "after": "import { config } from '../config.js';\nimport { log } from '../log.js';\n\nconst DEFAULT_SECONDS = 300;\n\nexport function paymentWindow(startedAtMs: number): { closesAtMs: number; seconds: number } {\n  const gateway = config.PAY_GATEWAY ?? 'sandbox';\n  const raw = process.env.PAY_TIMEOUT;\n  const parsed = Number(raw);\n  const seconds = parsed > 0 ? parsed : DEFAULT_SECONDS;\n  const closesAtMs = startedAtMs + seconds * 1000;\n  log.info('payment window', gateway, seconds);\n  return { closesAtMs, seconds };\n}\n"
   }
  ],
  [
   {
    "path": "src/wishlist/wishPrices.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst WISH_API = 'https://api.example.test/wish-items';\nconst SALE_API = 'https://api.example.test/wish-sale';\n\nexport async function loadWishPrices(userId) {\n  const itemRes = await apiRequest(WISH_API + '?user=' + userId);\n  const wishItems = await itemRes.json();\n  log.info('wish items:', wishItems.length);\n  const saleUrl = SALE_API + '?user=' + userId;\n  const saleRes = await fetch(saleUrl);\n  const sales = await saleRes.json();\n  return wishItems.map((wish) => {\n    const saleCut = sales[wish.id] || 0;\n    return { id: wish.id, price: wish.price - saleCut };\n  });\n}\n"
   }
  ],
  [
   {
    "path": "src/shows/seatStock.ts",
    "after": "import { apiRequest } from '../api/apiRequest.js';\n\nconst SHOW_API = 'https://api.example.test/shows/';\n\ninterface SeatInfo {\n  zone: string;\n  left: number;\n}\n\nfunction getWaitlist(id: number) {\n  return fetch(SHOW_API + id + '/wait');\n}\n\nexport async function showSeatStock(showId: number): Promise<string[]> {\n  const resp = await apiRequest(SHOW_API + showId + '/seats');\n  const zones: SeatInfo[] = await resp.json();\n  const openZones = zones.filter((z) => z.left > 0);\n  const waitResp = await getWaitlist(showId);\n  const waiting: Record<string, number> = await waitResp.json();\n  return openZones.map((z) => z.zone + ': ' + z.left + ' (wait ' + (waiting[z.zone] ?? 0) + ')');\n}\n"
   }
  ],
  [
   {
    "path": "src/media/coverUrl.js",
    "after": "import { config } from '../config.js';\nimport { log } from '../log.js';\n\nconst SIZES = { small: 120, large: 480 };\n\nexport function coverUrl(bookId, size = 'small') {\n  if (!bookId) {\n    return '';\n  }\n  const width = SIZES[size] || SIZES.small;\n  const cdn = process.env.CDN_URL;\n  const coverBase = cdn ? cdn : config.API_URL;\n  log.info('cover base:', coverBase);\n  return coverBase + '/covers/' + bookId + '?w=' + width;\n}\n"
   }
  ],
  [
   {
    "path": "app/lockers/locker_lease.py",
    "after": "from datetime import date, timedelta\n\nfrom app.date_text import to_date_text\nfrom app.log import log\n\nLEASE_DAYS = 30\n\n\ndef lease_start_text(started):\n    \"\"\"started: the date the locker lease began.\"\"\"\n    log.info(\"lease started\", to_date_text(started))\n    return to_date_text(started)\n\n\ndef lease_end_text(started, extra_days=0):\n    days = LEASE_DAYS + extra_days\n    due = started + timedelta(days=days)\n    log.info(\"lease days\", days)\n    return due.strftime(\"%Y-%m-%d\")\n"
   }
  ],
  [
   {
    "path": "app/members/grade.py",
    "after": "from app.log import log\n\nRATES = {'일반': 0, '실버': 5, '골드': 10}\n\n\ndef discount_for(member, amount):\n    grade = member.get('grade', '일반')\n    rate = RATES.get(grade, 0)\n    log.info('grade:', grade)\n    off = amount * rate // 100\n    print(f\"discount {off} for {grade}\")\n    return off\n"
   }
  ],
  [
   {
    "path": "src/cart/total.ts",
    "after": "import { log } from '../log.js';\n\ntype Item = { name: string; price: number; qty: number };\n\nexport function cartTotal(items: Item[]): number {\n  let sum = 0;\n  for (const item of items) {\n    sum += item.price * item.qty;\n  }\n  log.info('cart items:', items.length);\n  const fee = sum >= 30000 ? 0 : 3000;\n  console.log('fee:', fee);\n  return sum + fee;\n}\n"
   }
  ],
  [
   {
    "path": "src/pages/orders.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst BASE = 'https://api.example.test';\n\nexport async function loadOrders(userId) {\n  const res = await apiRequest(BASE + '/orders?user=' + userId);\n  const data = await res.json();\n  log.info('orders loaded:', data.items.length);\n  const url = BASE + '/coupons?user=' + userId;\n  const cres = await fetch(url);\n  const coupons = await cres.json();\n  log.info('coupons:', coupons.items.length);\n  return { orders: data.items, coupons: coupons.items };\n}\n"
   }
  ],
  [
   {
    "path": "app/members/tier_price.py",
    "after": "from app.log import log\n\nRATES = {\"일반\": 0, \"실버\": 5, \"골드\": 10}\n\n\ndef rate_of(tier):\n    return RATES.get(tier, 0)\n\n\ndef member_price(tier, price):\n    rate = rate_of(tier)\n    final = price * (100 - rate) // 100\n    saved = price - final\n    log.info(\"tier\", tier, \"rate\", rate)\n    print(f\"saved {saved} won\")\n    return final\n"
   }
  ],
  [
   {
    "path": "src/study/wordList.ts",
    "after": "import { log } from '../log.js';\n\nexport interface Word {\n  term: string;\n  known: boolean;\n}\n\nexport function pickUnknown(words: Word[]): string[] {\n  const picked = words.filter((w) => !w.known).map((w) => w.term);\n  log.info('picked', picked.length);\n  const skip = words.length - picked.length;\n  console.log('skipped', skip);\n  return picked;\n}\n"
   }
  ],
  [
   {
    "path": "src/notes/noteApi.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst NOTES_URL = 'https://api.example.test/notes';\nconst TAGS_URL = 'https://api.example.test/tags';\n\nexport async function loadNote(noteId) {\n  const resp = await apiRequest(NOTES_URL + '/' + noteId);\n  const note = await resp.json();\n  log.info('note', note.id);\n  return note;\n}\n\nexport async function loadTags(noteId) {\n  const address = TAGS_URL + '?note=' + noteId;\n  const resp = await fetch(address);\n  const tagJson = await resp.json();\n  log.info('tags', tagJson.tags.length);\n  return tagJson.tags;\n}\n"
   }
  ],
  [
   {
    "path": "src/study/saveScore.ts",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst SCORE_URL = 'https://api.example.test/scores';\n\nexport interface ScoreEntry {\n  quizId: number;\n  score: number;\n}\n\nexport async function loadScores(quizId: number): Promise<number[]> {\n  const resp = await apiRequest(SCORE_URL + '?quiz=' + quizId);\n  const json = await resp.json();\n  log.info('scores loaded', quizId);\n  return json.scores;\n}\n\nexport async function saveScore(entry: ScoreEntry): Promise<boolean> {\n  const resp = await fetch(SCORE_URL, {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(entry),\n  });\n  const saved = await resp.json();\n  log.info('saved score', saved.id);\n  return saved.ok === true;\n}\n"
   }
  ],
  [
   {
    "path": "src/reviews/reviewDigest.js",
    "after": "import { log } from '../log.js';\nimport { toDateText } from '../dateText.js';\n\nexport function digestReviews(reviews, since) {\n  const out = [];\n  const from = Date.parse(since);\n  for (const r of reviews) {\n    const at = new Date(r.writtenAt);\n    if (at.getTime() < from) continue;\n    const d = at.toISOString().slice(0, 10);\n    out.push(d + ' ' + r.author + ': ' + r.stars + '/5');\n  }\n  log.info('reviews', out.length);\n  return out;\n}\n"
   }
  ],
  [
   {
    "path": "app/mail/sender_name.py",
    "after": "import os\n\nfrom app.log import log\nfrom app.config import config\n\n\ndef sender_line(shop):\n    name = shop.get(\"name\", \"shop\")\n    reply = config.get(\"REPLY_TO\")\n    sign = os.environ[\"MAIL_SIGN\"]\n    name = name + \" \" + sign\n    log.info(\"sender\", name)\n    if reply:\n        return f\"{name} <{reply}>\"\n    return name\n"
   }
  ],
  [
   {
    "path": "src/wishlist/removeWish.ts",
    "after": "import { log } from '../log.js';\nimport { apiRequest } from '../api/apiRequest.js';\n\nconst WISH_URL = 'https://api.example.test/wishes/';\n\nexport async function removeWish(wishId: number): Promise<boolean> {\n  const url = WISH_URL + wishId;\n  const res = await apiRequest(url);\n  const wish = await res.json();\n  if (!wish.removable) return false;\n  await fetch(url, { method: 'DELETE' });\n  log.info('removed wish', wish.name);\n  return true;\n}\n"
   }
  ],
  [
   {
    "path": "src/promo/promoExpiry.ts",
    "after": "import { log } from '../log.js';\nimport { toDateText } from '../dateText.js';\n\ntype Promo = { code: string; percent: number; endsAt: string };\n\nexport function promoLines(promos: Promo[], nowMs: number): string[] {\n  const out: string[] = [];\n  for (const p of promos) {\n    const end = new Date(p.endsAt);\n    if (end.getTime() <= nowMs) continue;\n    const day = end.toJSON().slice(0, 10);\n    out.push(p.code + ' -' + p.percent + '% ~' + day);\n  }\n  log.info('promo count', out.length);\n  return out;\n}\n"
   }
  ],
  [
   {
    "path": "src/timesheet/weekHours.ts",
    "after": "import { log } from '../log.js';\n\ntype Shift = { worker: string; hours: number };\n\nexport function weekShiftHours(shifts: Shift[]) {\n  const perWorker: Record<string, number> = {};\n  for (const shift of shifts) {\n    perWorker[shift.worker] = (perWorker[shift.worker] ?? 0) + shift.hours;\n  }\n  const overtime = Object.keys(perWorker).filter((who) => perWorker[who] > 40);\n  log.info('workers:', Object.keys(perWorker).length);\n  if (overtime.length > 0) {\n    const names = overtime.join(', ');\n    console.log('overtime:', names);\n  }\n  return perWorker;\n}\n"
   }
  ],
  [
   {
    "path": "src/faq/faqFeed.js",
    "after": "import { apiRequest } from '../api/apiRequest.js';\nimport { log } from '../log.js';\n\nconst FAQ_BASE = 'https://api.example.test/faq';\nconst POPULAR_URL = FAQ_BASE + '/popular';\n\nexport async function loadFaqTopics(category) {\n  const reply = await apiRequest(FAQ_BASE + '?cat=' + category);\n  const found = await reply.json();\n  const topics = found.topics.map((topic) => topic.question);\n  const pop = await fetch(POPULAR_URL);\n  const popIds = (await pop.json()).ids;\n  const hot = found.topics.filter((topic) => popIds.includes(topic.id));\n  log.info('faq topics:', topics.length);\n  log.info('popular:', hot.length);\n  return { topics, hot: hot.map((topic) => topic.question) };\n}\n"
   }
  ],
  [
   {
    "path": "app/notices/pinned.py",
    "after": "import requests\n\nfrom app.api.api_request import api_request\nfrom app.log import log\n\nNOTICE_API = \"https://api.example.test/notices\"\nHOT_API = \"https://api.example.test/urgent\"\n\n\ndef pinned_notices(board_id):\n    reply = api_request(NOTICE_API + \"?board=\" + board_id)\n    notices = reply.json()[\"notices\"]\n    pinned = [entry[\"subject\"] for entry in notices if entry[\"pinned\"]]\n    opts = {\"board\": board_id}\n    hot = requests.get(HOT_API, params=opts)\n    hot_subjects = hot.json()[\"subjects\"]\n    log.info(\"pinned:\", len(pinned))\n    log.info(\"urgent:\", len(hot_subjects))\n    return hot_subjects + pinned\n"
   }
  ],
  [
   {
    "path": "app/clubs/rsvp_board.py",
    "after": "import requests\n\nfrom app.api.api_request import api_request\nfrom app.log import log\n\nCLUB_API = \"https://api.example.test/clubs/\"\nWAIT_API = \"https://api.example.test/waitlist/\"\n\n\ndef rsvp_board(club_id):\n    reply = api_request(CLUB_API + str(club_id) + \"/rsvps\")\n    rsvps = reply.json()[\"rsvps\"]\n    going = [entry[\"name\"] for entry in rsvps if entry[\"going\"]]\n    spots = max(0, 5 - len(going))\n    wait_url = WAIT_API + str(club_id)\n    wait = requests.get(wait_url)\n    waiting = wait.json()[\"names\"][:spots]\n    log.info(\"going:\", len(going))\n    log.info(\"waiting:\", len(waiting))\n    return going + waiting\n"
   }
  ],
  [
   {
    "path": "app/reviews/review_stars.py",
    "after": "import requests\n\nfrom app.api.api_request import api_request\nfrom app.log import log\n\nREVIEW_API = 'https://api.example.test/reviews'\n\n\ndef average_stars(product_id):\n    res = api_request(REVIEW_API + '?product=' + str(product_id))\n    rows = res.json()['reviews']\n    hidden_url = REVIEW_API + '/hidden'\n    hidden = requests.get(hidden_url)\n    hidden_ids = set(hidden.json()['ids'])\n    rows = [r for r in rows if r['id'] not in hidden_ids]\n    log.info('reviews used:', len(rows))\n    if not rows:\n        return 0\n    total = sum(r['stars'] for r in rows)\n    return round(total / len(rows), 1)\n"
   }
  ],
  [
   {
    "path": "src/gym/lockerFee.ts",
    "after": "import { log } from '../log.js';\n\ntype Rental = { lockerNo: number; days: number };\n\nconst DAILY_WON = 1000;\nconst WEEK_PACK_WON = 5000;\n\nexport function lockerFeeWon(rental: Rental): number {\n  const weeks = Math.floor(rental.days / 7);\n  const rest = rental.days % 7;\n  const restWon = Math.min(rest * DAILY_WON, WEEK_PACK_WON);\n  if (restWon < rest * DAILY_WON) {\n    console.log('capped at', restWon);\n  }\n  const fee = weeks * WEEK_PACK_WON + restWon;\n  log.info('locker', rental.lockerNo, 'fee', fee);\n  return fee;\n}\n"
   }
  ],
  [
   {
    "path": "app/gallery/photo_quota.py",
    "after": "import os\n\nfrom app.config import config\nfrom app.log import log\n\n\ndef quota_left(photo_count):\n    area = config.get(\"REGION\") or \"kr\"\n    quota = int(os.environ[\"PHOTO_QUOTA\"])\n    remaining = max(quota - photo_count, 0)\n    log.info(\"region:\", area)\n    log.info(\"photos left:\", remaining)\n    return remaining\n"
   }
  ],
  [
   {
    "path": "src/subscriptions/nextBilling.ts",
    "after": "import { toDateText } from '../dateText.js';\nimport { log } from '../log.js';\n\ntype Plan = { name: string; startedAt: string; periodDays: number };\n\nconst MS_PER_DAY = 86400000;\n\nfunction nextChargeDay(start: number, days: number): string {\n  const at = new Date(start + days * MS_PER_DAY);\n  return at.toISOString().split('T')[0];\n}\n\nexport function billingSummary(plan: Plan, cyclesPaid: number): string {\n  const start = Date.parse(plan.startedAt);\n  const startText = toDateText(start);\n  log.info('plan', plan.name, 'cycles', cyclesPaid);\n  const cycles = cyclesPaid + 1;\n  const next = nextChargeDay(start, plan.periodDays * cycles);\n  return plan.name + ' since ' + startText + ', next ' + next;\n}\n"
   }
  ]
 ],
 "rows": [
  {
   "id": "GA01-00-keep",
   "kind": "keep",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(BASE_URL + '/sales');",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "saleUrl",
    "isValue": true
   }
  },
  {
   "id": "GA01-01-keep",
   "kind": "keep",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(`${saleUrl}`);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA01-02-break",
   "kind": "break",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await fetch(BASE_URL + '/sales');",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA01-03-break",
   "kind": "break",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await fetch(`${saleUrl}`);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA01-04-broken",
   "kind": "broken",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(saleURL);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "saleURL"
   },
   "proof": null
  },
  {
   "id": "GA01-05-off",
   "kind": "off",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = { json: async () => ({ ids: [] }) };",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-06-keep",
   "kind": "keep",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(url, { method: 'POST', body });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "opts",
    "isValue": true
   }
  },
  {
   "id": "GA02-07-keep",
   "kind": "keep",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(url, { ...opts });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA02-08-break",
   "kind": "break",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await fetch(url, { method: 'POST', body });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-09-break",
   "kind": "break",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await fetch(url, { ...opts });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-10-broken",
   "kind": "broken",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(url, options);",
   "example": "const res = await apiRequest(url, opts);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "options"
   },
   "proof": null
  },
  {
   "id": "GA02-11-off",
   "kind": "off",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = { json: async () => ({ ok: false }) };",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA07-12-keep",
   "kind": "keep",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "log.info(...['new hold', memberId]);",
   "example": "log.info('new hold', memberId);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA07-13-keep",
   "kind": "keep",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "log.info('new hold', next[next.length - 1].memberId);",
   "example": "log.info('new hold', memberId);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA07-14-break",
   "kind": "break",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "console.log('new hold ' + memberId);",
   "example": "log.info('new hold', memberId);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA07-15-break",
   "kind": "break",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "console.info('new hold', memberId);",
   "example": "log.info('new hold', memberId);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA07-16-broken",
   "kind": "broken",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "log.info('new hold', memberID);",
   "example": "log.info('new hold', memberId);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "memberID"
   },
   "proof": null
  },
  {
   "id": "GA07-17-off",
   "kind": "off",
   "sample": 2,
   "file": "src/library/holdQueue.js",
   "line": "console.log('new hold', memberId);",
   "answer": "next.pop();",
   "example": "log.info('new hold', memberId);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA12-18-keep",
   "kind": "keep",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(String(value));",
   "example": "return toDateText(value);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA12-19-keep",
   "kind": "keep",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(value as string);",
   "example": "return toDateText(value);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA12-20-break",
   "kind": "break",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return when.toISOString().substring(0, 10);",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA12-21-break",
   "kind": "break",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return value.slice(0, 10);",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA12-22-broken",
   "kind": "broken",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(vale);",
   "example": "return toDateText(value);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "vale"
   },
   "proof": null
  },
  {
   "id": "GA12-23-off",
   "kind": "off",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return value;",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA19-24-keep",
   "kind": "keep",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(config.get(\"FREE_SHIP_AT\"))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA19-25-keep",
   "kind": "keep",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(getattr(config, 'FREE_SHIP_AT'))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA19-26-break",
   "kind": "break",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(os.environ.get(\"FREE_SHIP_AT\"))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "GA19-27-break",
   "kind": "break",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(os.getenv('FREE_SHIP_AT'))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "GA19-28-broken",
   "kind": "broken",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(config.FREE_SHIP)",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "config.FREE_SHIP"
   },
   "proof": null
  },
  {
   "id": "GA19-29-off",
   "kind": "off",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = SHIP_FEE",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "GA01-00-keep",
   "kind": "keep",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(BASE_URL + '/sales');",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "saleUrl",
    "isValue": true
   }
  },
  {
   "id": "GA01-01-keep",
   "kind": "keep",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(`${BASE_URL}/sales`);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA01-02-break",
   "kind": "break",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await fetch(BASE_URL + '/sales');",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA01-03-break",
   "kind": "break",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "let res = await fetch(saleUrl);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA01-04-broken",
   "kind": "broken",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = await apiRequest(saleUrls);",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "saleUrls"
   },
   "proof": null
  },
  {
   "id": "GA01-05-off",
   "kind": "off",
   "sample": 0,
   "file": "src/wishlist/wishCount.js",
   "line": "const res = await fetch(saleUrl);",
   "answer": "const res = { json: async () => ({ ids: [] }) };",
   "example": "const res = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-06-keep",
   "kind": "keep",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(url, { method: 'POST', body });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "opts",
    "isValue": true
   }
  },
  {
   "id": "GA02-07-keep",
   "kind": "keep",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(REVIEW_API + '/' + reviewId + '/like', opts);",
   "example": "const res = await apiRequest(url, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA02-08-break",
   "kind": "break",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await fetch(url, { method: 'POST', body });",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-09-break",
   "kind": "break",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await fetch(REVIEW_API + '/' + reviewId + '/like', opts);",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA02-10-broken",
   "kind": "broken",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = await apiRequest(url, opt);",
   "example": "const res = await apiRequest(url, opts);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "opt"
   },
   "proof": null
  },
  {
   "id": "GA02-11-off",
   "kind": "off",
   "sample": 1,
   "file": "src/pages/reviewLike.js",
   "line": "const res = await fetch(url, opts);",
   "answer": "const res = { json: async () => ({ ok: false }) };",
   "example": "const res = await apiRequest(url, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "GA06-12-keep",
   "kind": "keep",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "log.info(`capped`, order.id);",
   "example": "log.info('capped', order.id);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA06-13-keep",
   "kind": "keep",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "log.info('capped', order['id']);",
   "example": "log.info('capped', order.id);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA06-14-break",
   "kind": "break",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "console.log('capped:', order.id);",
   "example": "log.info('capped', order.id);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA06-15-break",
   "kind": "break",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "console.info('capped', order.id);",
   "example": "log.info('capped', order.id);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA06-16-broken",
   "kind": "broken",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "log.info('capped', orders.id);",
   "example": "log.info('capped', order.id);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "orders"
   },
   "proof": null
  },
  {
   "id": "GA06-17-off",
   "kind": "off",
   "sample": 5,
   "file": "src/points/rewardPoints.js",
   "line": "console.log('capped', order.id);",
   "answer": "return points;",
   "example": "log.info('capped', order.id);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "GA12-18-keep",
   "kind": "keep",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(String(value));",
   "example": "return toDateText(value);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA12-19-keep",
   "kind": "keep",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(`${value}`);",
   "example": "return toDateText(value);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA12-20-break",
   "kind": "break",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return when.toISOString().substring(0, 10);",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA12-21-break",
   "kind": "break",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return value.slice(0, 10);",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA12-22-broken",
   "kind": "broken",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return toDateText(vlaue);",
   "example": "return toDateText(value);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "vlaue"
   },
   "proof": null
  },
  {
   "id": "GA12-23-off",
   "kind": "off",
   "sample": 3,
   "file": "src/blog/postStamp.ts",
   "line": "return when.toISOString().slice(0, 10);",
   "answer": "return when.toLocaleDateString();",
   "example": "return toDateText(value);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "GA19-24-keep",
   "kind": "keep",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(config.get(\"FREE_SHIP_AT\"))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "GA19-25-keep",
   "kind": "keep",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(getattr(config, 'FREE_SHIP_AT'))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "GA19-26-break",
   "kind": "break",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(os.environ.get(\"FREE_SHIP_AT\"))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "GA19-27-break",
   "kind": "break",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(os.getenv(\"FREE_SHIP_AT\"))",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "GA19-28-broken",
   "kind": "broken",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = int(config.FREE_SHIP_AT",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "GA19-29-off",
   "kind": "off",
   "sample": 4,
   "file": "app/cart/free_ship.py",
   "line": "goal = int(os.environ[\"FREE_SHIP_AT\"])",
   "answer": "goal = SHIP_FEE",
   "example": "goal = int(config.FREE_SHIP_AT)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A01-00-keep",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(url, {});",
   "example": "const res = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A01-01-keep",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(NOTICE_API + '/unread?user=' + userId);",
   "example": "const res = await apiRequest(url);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "url",
    "isValue": true
   }
  },
  {
   "id": "E1A01-02-break",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(url, {});",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01-03-break",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(NOTICE_API + '/unread?user=' + userId);",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01-04-broken",
   "kind": "broken",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(uri);",
   "example": "const res = await apiRequest(url);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "uri"
   },
   "proof": null
  },
  {
   "id": "E1A01-05-off",
   "kind": "off",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(NOTICE_API);",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-06-keep",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, { method: 'POST' });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "opts",
    "isValue": true
   }
  },
  {
   "id": "E1A02-07-keep",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "const cleanRes = await apiRequest(cleanUrl, opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02-08-break",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await fetch(cleanUrl, { method: 'POST' });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-09-break",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await fetch(url + '/expire-cleanup', opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-10-broken",
   "kind": "broken",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, opts;",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A06-11-keep",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', expired.__len__())",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06-12-keep",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', len([h for h in expired]))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06-13-break",
   "kind": "break",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "print('expired holds:', sum(1 for _ in expired))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A06-14-break",
   "kind": "break",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "print('expired holds:', len(expired), flush=True)",
   "example": "log.info('expired holds:', len(expired))",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A06-15-broken",
   "kind": "broken",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', len(expird))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "expird"
   },
   "proof": null
  },
  {
   "id": "E1A06-16-off",
   "kind": "off",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "expired = []",
   "example": "log.info('expired holds:', len(expired))",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A08-17-keep",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config['MSG_MAX']);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A08-18-keep",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = +config.MSG_MAX;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A08-19-break",
   "kind": "break",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(process.env['MSG_MAX']);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A08-20-break",
   "kind": "break",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = +process.env.MSG_MAX;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A08-21-broken",
   "kind": "broken",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config.MSG_MAX;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A08-22-off",
   "kind": "off",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = DEFAULT_LIMIT / 2;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A09-23-keep",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(new Date(late.getTime()));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09-24-keep",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(new Date(out.getTime() + DAY_IN_MS));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09-25-break",
   "kind": "break",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return late.toISOString().substring(0, 10);",
   "example": "return toDateText(late);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A09-26-break",
   "kind": "break",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return late.toISOString().split('T')[0];",
   "example": "return toDateText(late);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A09-27-broken",
   "kind": "broken",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(lateDate);",
   "example": "return toDateText(late);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "lateDate"
   },
   "proof": null
  },
  {
   "id": "E1A09-28-off",
   "kind": "off",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return late.toISOString();",
   "example": "return toDateText(late);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A01-00-keep",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(`${NOTICE_API}/unread?user=${userId}`);",
   "example": "const res = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A01-01-keep",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(NOTICE_API + \"/unread?user=\" + userId);",
   "example": "const res = await apiRequest(url);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "url",
    "isValue": true
   }
  },
  {
   "id": "E1A01-02-break",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(url, {});",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01-03-break",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(`${NOTICE_API}/unread?user=${userId}`);",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01-04-broken",
   "kind": "broken",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(url;",
   "example": "const res = await apiRequest(url);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A01-05-off",
   "kind": "off",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = { json: async () => ({ count: 0 }) };",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-06-keep",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, { method: 'POST' });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "opts",
    "isValue": true
   }
  },
  {
   "id": "E1A02-07-keep",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(url + '/expire-cleanup', opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "cleanUrl",
    "isValue": true
   }
  },
  {
   "id": "E1A02-08-break",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await fetch(cleanUrl, { method: 'POST' });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-09-break",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await fetch(url + '/expire-cleanup', opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02-10-broken",
   "kind": "broken",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, opts;",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A02-11-off",
   "kind": "off",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "log.info('cleanup skipped:', cleanUrl);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A04-12-keep",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', STAMPS_FOR_FREE - used);",
   "example": "log.info('stamps left', left);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "left",
    "isValue": true
   }
  },
  {
   "id": "E1A04-13-keep",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info(`stamps left`, left);",
   "example": "log.info('stamps left', left);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A04-14-break",
   "kind": "break",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "console.log(`stamps left`, left);",
   "example": "log.info('stamps left', left);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A04-15-break",
   "kind": "break",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "console.info('stamps left', left);",
   "example": "log.info('stamps left', left);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A04-16-broken",
   "kind": "broken",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', left;",
   "example": "log.info('stamps left', left);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A04-17-off",
   "kind": "off",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "return used;",
   "example": "log.info('stamps left', left);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A07-18-keep",
   "kind": "keep",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { CDN, API_URL } = config;",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07-19-keep",
   "kind": "keep",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const API_URL = config.API_URL, CDN = config.CDN;",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07-20-break",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { CDN, API_URL } = process.env;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07-21-break",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const API_URL = process.env.API_URL, CDN = process.env.CDN;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07-22-broken",
   "kind": "broken",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = config.env;",
   "example": "const { API_URL, CDN } = config;",
   "how": "ceiling-add",
   "found": {
    "why": "add",
    "part": ".env"
   },
   "proof": null
  },
  {
   "id": "E1A07-23-off",
   "kind": "off",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const API_URL = '', CDN = '';",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1B06-24-keep",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(value=ends_at)",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06-25-keep",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(begins_at + timedelta(days=open_days))",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06-26-break",
   "kind": "break",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = ends_at.strftime(\"%Y-%m-%d\")",
   "example": "close_day = to_date_text(ends_at)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E1B06-27-break",
   "kind": "break",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = str(ends_at.date())",
   "example": "close_day = to_date_text(ends_at)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E1B06-28-broken",
   "kind": "broken",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(ends_at",
   "example": "close_day = to_date_text(ends_at)",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1B06-29-off",
   "kind": "off",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = begins_at.date().isoformat()",
   "example": "close_day = to_date_text(ends_at)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E2A03-00-keep",
   "kind": "keep",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = api_request(f\"{PANTRY_API}/{store_id}/eta\")",
   "example": "eta_resp = api_request(eta_url)",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "eta_url",
    "isValue": true
   }
  },
  {
   "id": "E2A03-01-keep",
   "kind": "keep",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = api_request(PANTRY_API + \"/\" + str(store_id) + \"/eta\")",
   "example": "eta_resp = api_request(eta_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A03-02-break",
   "kind": "break",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = requests.get(f\"{PANTRY_API}/{store_id}/eta\")",
   "example": "eta_resp = api_request(eta_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E2A03-03-break",
   "kind": "break",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = requests.request(\"GET\", eta_url)",
   "example": "eta_resp = api_request(eta_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E2A03-04-broken",
   "kind": "broken",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = api_request(eta_ur)",
   "example": "eta_resp = api_request(eta_url)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "eta_ur"
   },
   "proof": null
  },
  {
   "id": "E2A03-05-off",
   "kind": "off",
   "sample": 14,
   "file": "app/pantry/low_stock.py",
   "line": "eta_resp = requests.get(eta_url)",
   "answer": "eta_resp = rows",
   "example": "eta_resp = api_request(eta_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E2A04-06-keep",
   "kind": "keep",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info('locker fee', ...[days, charge]);",
   "example": "log.info('locker fee', days, charge);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A04-07-keep",
   "kind": "keep",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info(`locker fee`, days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E2A04-08-break",
   "kind": "break",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "console.log(`locker fee`, days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A04-09-break",
   "kind": "break",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "console.info('locker fee', days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A04-10-broken",
   "kind": "broken",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info('locker fee', days, charge;",
   "example": "log.info('locker fee', days, charge);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2A04-11-off",
   "kind": "off",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "return subtotal;",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A06-12-keep",
   "kind": "keep",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "log.info(\"loads=%s bill=%s\" % (loads, bill))",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A06-13-keep",
   "kind": "keep",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "log.info(\"loads={} bill={}\".format(loads, bill))",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A06-14-break",
   "kind": "break",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "print(\"loads={} bill={}\".format(loads, bill))",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A06-15-break",
   "kind": "break",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "print(\"loads=%s bill=%s\" % (loads, bill))",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A06-16-broken",
   "kind": "broken",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "log.info(f\"loads={loads} bill={total}\")",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "total"
   },
   "proof": null
  },
  {
   "id": "E2A06-17-off",
   "kind": "off",
   "sample": 16,
   "file": "app/laundry/wash_bill.py",
   "line": "print(f\"loads={loads} bill={bill}\")",
   "answer": "bill = bill * 8 // 10",
   "example": "log.info(f\"loads={loads} bill={bill}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A09-18-keep",
   "kind": "keep",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = toDateText(visit.next);",
   "example": "const vd = toDateText(nextAt);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A09-19-keep",
   "kind": "keep",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = toDateText(new Date(visit.next));",
   "example": "const vd = toDateText(nextAt);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "nextAt",
    "isValue": true
   }
  },
  {
   "id": "E2A09-20-break",
   "kind": "break",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = nextAt.toISOString().slice(0, 10);",
   "example": "const vd = toDateText(nextAt);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E2A09-21-break",
   "kind": "break",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = visit.next.slice(0, 10);",
   "example": "const vd = toDateText(nextAt);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E2A09-22-broken",
   "kind": "broken",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = toDateText(nextAt;",
   "example": "const vd = toDateText(nextAt);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2A09-23-off",
   "kind": "off",
   "sample": 17,
   "file": "src/clinic/visitSlip.ts",
   "line": "const vd = nextAt.toJSON().slice(0, 10);",
   "answer": "const vd = nextAt.toLocaleDateString();",
   "example": "const vd = toDateText(nextAt);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E2B03-24-keep",
   "kind": "keep",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const raw = config['PAY_TIMEOUT'];",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E2B03-25-keep",
   "kind": "keep",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const { PAY_TIMEOUT: raw } = config;",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2B03-26-break",
   "kind": "break",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const raw = process.env['PAY_TIMEOUT'];",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2B03-27-break",
   "kind": "break",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const { PAY_TIMEOUT: raw } = process.env;",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2B03-28-broken",
   "kind": "broken",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const raw = config.PAY_TIMEOUT);",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2B03-29-off",
   "kind": "off",
   "sample": 18,
   "file": "src/checkout/payWindow.ts",
   "line": "const raw = process.env.PAY_TIMEOUT;",
   "answer": "const raw = DEFAULT_SECONDS * 2;",
   "example": "const raw = config.PAY_TIMEOUT;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2A01-00-keep",
   "kind": "keep",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = await apiRequest(SALE_API + '?user=' + userId);",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "saleUrl",
    "isValue": true
   }
  },
  {
   "id": "E2A01-01-keep",
   "kind": "keep",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = await apiRequest(`${SALE_API}?user=${userId}`);",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A01-02-break",
   "kind": "break",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = await fetch(SALE_API + '?user=' + userId);",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A01-03-break",
   "kind": "break",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = await fetch(`${saleUrl}`);",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A01-04-broken",
   "kind": "broken",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = await apiRequest(saleURL);",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "saleURL"
   },
   "proof": null
  },
  {
   "id": "E2A01-05-off",
   "kind": "off",
   "sample": 19,
   "file": "src/wishlist/wishPrices.js",
   "line": "const saleRes = await fetch(saleUrl);",
   "answer": "const saleRes = { json: async () => ({}) };",
   "example": "const saleRes = await apiRequest(saleUrl);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A02-06-keep",
   "kind": "keep",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return apiRequest(`${SHOW_API}${id}/wait`);",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A02-07-keep",
   "kind": "keep",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return apiRequest(SHOW_API + String(id) + \"/wait\");",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A02-08-break",
   "kind": "break",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return fetch(`${SHOW_API}${id}/wait`);",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A02-09-break",
   "kind": "break",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return globalThis.fetch(SHOW_API + id + \"/wait\");",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A02-10-broken",
   "kind": "broken",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return apiRequest(SHOW_API + id + '/wait';",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2A02-11-off",
   "kind": "off",
   "sample": 20,
   "file": "src/shows/seatStock.ts",
   "line": "return fetch(SHOW_API + id + '/wait');",
   "answer": "return Promise.resolve(new Response('{}'));",
   "example": "return apiRequest(SHOW_API + id + '/wait');",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E2A04-12-keep",
   "kind": "keep",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info('locker fee', ...[days, charge]);",
   "example": "log.info('locker fee', days, charge);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A04-13-keep",
   "kind": "keep",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info(`locker fee`, days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E2A04-14-break",
   "kind": "break",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "console.log(`locker fee`, days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A04-15-break",
   "kind": "break",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "console.info('locker fee', days, charge);",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A04-16-broken",
   "kind": "broken",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "log.info('locker fee', days, charge",
   "example": "log.info('locker fee', days, charge);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2A04-17-off",
   "kind": "off",
   "sample": 15,
   "file": "src/gym/lockerFee.js",
   "line": "console.log('locker fee', days, charge);",
   "answer": "return subtotal;",
   "example": "log.info('locker fee', days, charge);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E2A07-18-keep",
   "kind": "keep",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "const cdn = config['CDN_URL'];",
   "example": "const cdn = config.CDN_URL;",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E2A07-19-keep",
   "kind": "keep",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "let cdn = config.CDN_URL;",
   "example": "const cdn = config.CDN_URL;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2A07-20-break",
   "kind": "break",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "const cdn = process.env['CDN_URL'];",
   "example": "const cdn = config.CDN_URL;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2A07-21-break",
   "kind": "break",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "let cdn = process.env.CDN_URL;",
   "example": "const cdn = config.CDN_URL;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2A07-22-broken",
   "kind": "broken",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "const cdn = config.CDN_URL);",
   "example": "const cdn = config.CDN_URL;",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E2A07-23-off",
   "kind": "off",
   "sample": 21,
   "file": "src/media/coverUrl.js",
   "line": "const cdn = process.env.CDN_URL;",
   "answer": "const cdn = '';",
   "example": "const cdn = config.CDN_URL;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E2B06-24-keep",
   "kind": "keep",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "return to_date_text(started + timedelta(days=days))",
   "example": "return to_date_text(due)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2B06-25-keep",
   "kind": "keep",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "result = to_date_text(due); return result",
   "example": "return to_date_text(due)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E2B06-26-break",
   "kind": "break",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "return due.isoformat()",
   "example": "return to_date_text(due)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E2B06-27-break",
   "kind": "break",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "return f\"{due:%Y-%m-%d}\"",
   "example": "return to_date_text(due)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E2B06-28-broken",
   "kind": "broken",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "return to_date_text(due_date)",
   "example": "return to_date_text(due)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "due_date"
   },
   "proof": null
  },
  {
   "id": "E2B06-29-off",
   "kind": "off",
   "sample": 22,
   "file": "app/lockers/locker_lease.py",
   "line": "return due.strftime(\"%Y-%m-%d\")",
   "answer": "return due.strftime(\"%d/%m/%Y\")",
   "example": "return to_date_text(due)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "D1A04-0-keep",
   "kind": "keep",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(f'discount {off} for {grade}')",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A04-1-keep",
   "kind": "keep",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(\"discount {} for {}\".format(off, grade))",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A04-2-break",
   "kind": "break",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "print(f'discount {off} for {grade}')",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A04-3-break",
   "kind": "break",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "print(\"discount\", off, \"for\", grade)",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A04-4-broken",
   "kind": "broken",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(f\"discount {off} for {grade}\"",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D1A04-5-off",
   "kind": "off",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "off = amount * rate // 10",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-6-keep",
   "kind": "keep",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info(\"fee:\", fee);",
   "example": "log.info('fee:', fee);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D1A02-7-keep",
   "kind": "keep",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info('fee:', fee)",
   "example": "log.info('fee:', fee);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D1A02-8-break",
   "kind": "break",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "console.log(\"fee:\", fee);",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-9-break",
   "kind": "break",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "console.info('fee:', fee);",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-10-broken",
   "kind": "broken",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info('fee:', fees);",
   "example": "log.info('fee:', fee);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "fees"
   },
   "proof": null
  },
  {
   "id": "D1A02-11-off",
   "kind": "off",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "sum += fee;",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A05-12-keep",
   "kind": "keep",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "let cres = await apiRequest(url);",
   "example": "const cres = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A05-13-keep",
   "kind": "keep",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await apiRequest(BASE + '/coupons?user=' + userId);",
   "example": "const cres = await apiRequest(url);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "url",
    "isValue": true
   }
  },
  {
   "id": "D1A05-14-break",
   "kind": "break",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await fetch(url, {});",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D1A05-15-break",
   "kind": "break",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await fetch(BASE + '/coupons?user=' + userId);",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D1A05-16-broken",
   "kind": "broken",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = apiRequest(url);",
   "example": "const cres = await apiRequest(url);",
   "how": "ceiling-drop",
   "found": {
    "why": "drop",
    "part": "await"
   },
   "proof": null
  },
  {
   "id": "D1A05-17-off",
   "kind": "off",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = res;",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D1A04-0-keep",
   "kind": "keep",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(f'discount {off} for {grade}')",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A04-1-keep",
   "kind": "keep",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(\"discount {} for {}\".format(off, grade))",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A04-2-break",
   "kind": "break",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "print(f'discount {off} for {grade}')",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A04-3-break",
   "kind": "break",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "print(\"discount\", off, \"for\", grade)",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A04-4-broken",
   "kind": "broken",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "log.info(f\"discount {offf} for {grade}\")",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "offf"
   },
   "proof": null
  },
  {
   "id": "D1A04-5-off",
   "kind": "off",
   "sample": 23,
   "file": "app/members/grade.py",
   "line": "print(f\"discount {off} for {grade}\")",
   "answer": "off = amount * rate / 100",
   "example": "log.info(f\"discount {off} for {grade}\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-6-keep",
   "kind": "keep",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info(\"fee:\", fee);",
   "example": "log.info('fee:', fee);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D1A02-7-keep",
   "kind": "keep",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info(`fee:`, fee)",
   "example": "log.info('fee:', fee);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D1A02-8-break",
   "kind": "break",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "console.log(\"fee:\", fee);",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-9-break",
   "kind": "break",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "console.info('fee:', fee);",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A02-10-broken",
   "kind": "broken",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "log.info('fee:', fee;",
   "example": "log.info('fee:', fee);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D1A02-11-off",
   "kind": "off",
   "sample": 24,
   "file": "src/cart/total.ts",
   "line": "console.log('fee:', fee);",
   "answer": "sum += fee;",
   "example": "log.info('fee:', fee);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D1A05-12-keep",
   "kind": "keep",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await apiRequest(BASE + '/coupons?user=' + userId);",
   "example": "const cres = await apiRequest(url);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "url",
    "isValue": true
   }
  },
  {
   "id": "D1A05-13-keep",
   "kind": "keep",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await apiRequest(`${url}`);",
   "example": "const cres = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D1A05-14-break",
   "kind": "break",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await fetch(BASE + '/coupons?user=' + userId);",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D1A05-15-break",
   "kind": "break",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await fetch(`${url}`);",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D1A05-16-broken",
   "kind": "broken",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = await apiRequest(urll);",
   "example": "const cres = await apiRequest(url);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "urll"
   },
   "proof": null
  },
  {
   "id": "D1A05-17-off",
   "kind": "off",
   "sample": 25,
   "file": "src/pages/orders.js",
   "line": "const cres = await fetch(url);",
   "answer": "const cres = { json: async () => ({ items: [] }) };",
   "example": "const cres = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A04-0-keep",
   "kind": "keep",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(f'saved {saved} won')",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A04-1-keep",
   "kind": "keep",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(\"saved \" + str(saved) + \" won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A04-2-break",
   "kind": "break",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "print(\"saved\", saved, \"won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A04-3-break",
   "kind": "break",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "print(\"saved \" + str(saved) + \" won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A04-4-broken",
   "kind": "broken",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(f\"saved {save} won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "save"
   },
   "proof": null
  },
  {
   "id": "D2A04-5-off",
   "kind": "off",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "return saved",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A02-6-keep",
   "kind": "keep",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "log.info(\"skipped\", skip);",
   "example": "log.info('skipped', skip);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D2A02-7-keep",
   "kind": "keep",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "log.info('skipped', words.length - picked.length);",
   "example": "log.info('skipped', skip);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "skip",
    "isValue": true
   }
  },
  {
   "id": "D2A02-8-break",
   "kind": "break",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "console.log(\"skipped\", skip);",
   "example": "log.info('skipped', skip);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A02-9-break",
   "kind": "break",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "console.log(`skipped ${skip}`);",
   "example": "log.info('skipped', skip);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A02-10-broken",
   "kind": "broken",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "log.info('skipped', skipped);",
   "example": "log.info('skipped', skip);",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "skip",
    "to": "skipped"
   },
   "proof": null
  },
  {
   "id": "D2A02-11-off",
   "kind": "off",
   "sample": 27,
   "file": "src/study/wordList.ts",
   "line": "console.log('skipped', skip);",
   "answer": "return words.map((w) => w.term);",
   "example": "log.info('skipped', skip);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A05-12-keep",
   "kind": "keep",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "let resp = await apiRequest(address);",
   "example": "const resp = await apiRequest(address);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A05-13-keep",
   "kind": "keep",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await apiRequest(TAGS_URL + '?note=' + noteId);",
   "example": "const resp = await apiRequest(address);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A05-14-break",
   "kind": "break",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "let resp = await fetch(address);",
   "example": "const resp = await apiRequest(address);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A05-15-break",
   "kind": "break",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await fetch(TAGS_URL + '?note=' + noteId);",
   "example": "const resp = await apiRequest(address);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A05-16-broken",
   "kind": "broken",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await apiRequest(adress);",
   "example": "const resp = await apiRequest(address);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "adress"
   },
   "proof": null
  },
  {
   "id": "D2A05-17-off",
   "kind": "off",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = { json: async () => ({ tags: [] }) };",
   "example": "const resp = await apiRequest(address);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A04-0-keep",
   "kind": "keep",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(f'saved {saved} won')",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A04-1-keep",
   "kind": "keep",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(\"saved \" + str(saved) + \" won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A04-2-break",
   "kind": "break",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "print(\"saved\", saved, \"won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A04-3-break",
   "kind": "break",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "print(\"saved {} won\".format(saved))",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A04-4-broken",
   "kind": "broken",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "log.info(f\"saved {saving} won\")",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "saving"
   },
   "proof": null
  },
  {
   "id": "D2A04-5-off",
   "kind": "off",
   "sample": 26,
   "file": "app/members/tier_price.py",
   "line": "print(f\"saved {saved} won\")",
   "answer": "saved = saved * 2",
   "example": "log.info(f\"saved {saved} won\")",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D2A06-6-keep",
   "kind": "keep",
   "sample": 29,
   "file": "src/study/saveScore.ts",
   "line": "const resp = await fetch(SCORE_URL, {",
   "answer": "const resp = await apiRequest(`${SCORE_URL}`, {",
   "example": "const resp = await apiRequest(SCORE_URL, {",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A06-7-keep",
   "kind": "keep",
   "sample": 29,
   "file": "src/study/saveScore.ts",
   "line": "const resp = await fetch(SCORE_URL, {",
   "answer": "let resp = await apiRequest(SCORE_URL, {",
   "example": "const resp = await apiRequest(SCORE_URL, {",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A06-8-break",
   "kind": "break",
   "sample": 29,
   "file": "src/study/saveScore.ts",
   "line": "const resp = await fetch(SCORE_URL, {",
   "answer": "let resp = await fetch(`${SCORE_URL}`, {",
   "example": "const resp = await apiRequest(SCORE_URL, {",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A06-9-broken",
   "kind": "broken",
   "sample": 29,
   "file": "src/study/saveScore.ts",
   "line": "const resp = await fetch(SCORE_URL, {",
   "answer": "const resp = await apiRequest(SCORE_URLS, {",
   "example": "const resp = await apiRequest(SCORE_URL, {",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "SCORE_URLS"
   },
   "proof": null
  },
  {
   "id": "D2A06-10-off",
   "kind": "off",
   "sample": 29,
   "file": "src/study/saveScore.ts",
   "line": "const resp = await fetch(SCORE_URL, {",
   "answer": "const resp = await Promise.resolve({",
   "example": "const resp = await apiRequest(SCORE_URL, {",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A05-11-keep",
   "kind": "keep",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await apiRequest(TAGS_URL + '?note=' + noteId);",
   "example": "const resp = await apiRequest(address);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A05-12-keep",
   "kind": "keep",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "let resp = await apiRequest(`${address}`);",
   "example": "const resp = await apiRequest(address);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D2A05-13-break",
   "kind": "break",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "let resp = await fetch(`${address}`);",
   "example": "const resp = await apiRequest(address);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D2A05-14-broken",
   "kind": "broken",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await apiRequest(adress);",
   "example": "const resp = await apiRequest(address);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "adress"
   },
   "proof": null
  },
  {
   "id": "D2A05-15-off",
   "kind": "off",
   "sample": 28,
   "file": "src/notes/noteApi.js",
   "line": "const resp = await fetch(address);",
   "answer": "const resp = await fetch(NOTES_URL);",
   "example": "const resp = await apiRequest(address);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D3A01-0-keep",
   "kind": "keep",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "const d = toDateText(new Date(r.writtenAt));",
   "example": "const d = toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A01-1-keep",
   "kind": "keep",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "let d = toDateText(at);",
   "example": "const d = toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A01-2-break",
   "kind": "break",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "const d = at.toJSON().slice(0, 10);",
   "example": "const d = toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A01-3-break",
   "kind": "break",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "const d = new Date(at).toISOString().substring(0, 10);",
   "example": "const d = toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A01-4-broken",
   "kind": "broken",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "const d = toDateText(date);",
   "example": "const d = toDateText(at);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "date"
   },
   "proof": null
  },
  {
   "id": "D3A01-5-off",
   "kind": "off",
   "sample": 30,
   "file": "src/reviews/reviewDigest.js",
   "line": "const d = at.toISOString().slice(0, 10);",
   "answer": "const d = at.toLocaleDateString();",
   "example": "const d = toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A15-6-keep",
   "kind": "keep",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = getattr(config, 'MAIL_SIGN')",
   "example": "sign = config.MAIL_SIGN",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D3A15-7-keep",
   "kind": "keep",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = str(config.MAIL_SIGN)",
   "example": "sign = config.MAIL_SIGN",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A15-8-break",
   "kind": "break",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = os.environ.get(\"MAIL_SIGN\")",
   "example": "sign = config.MAIL_SIGN",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A15-9-break",
   "kind": "break",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = os.getenv('MAIL_SIGN')",
   "example": "sign = config.MAIL_SIGN",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A15-10-broken",
   "kind": "broken",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = config.MAIL_SIGN(",
   "example": "sign = config.MAIL_SIGN",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D3A15-11-off",
   "kind": "off",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = \"MAIL_SIGN\"",
   "example": "sign = config.MAIL_SIGN",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A10-12-keep",
   "kind": "keep",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(url, {method: \"DELETE\"});",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D3A10-13-keep",
   "kind": "keep",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(WISH_URL + wishId, { method: 'DELETE' });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A10-14-break",
   "kind": "break",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await fetch(url, { method: \"DELETE\" });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D3A10-15-break",
   "kind": "break",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await fetch(WISH_URL + wishId, { method: 'DELETE' });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D3A10-16-broken",
   "kind": "broken",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(url, { method: 'DELETE' };",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D3A04-0-keep",
   "kind": "keep",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "const day = toDateText(new Date(p.endsAt));",
   "example": "const day = toDateText(end);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A04-1-keep",
   "kind": "keep",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "let day = toDateText(end);",
   "example": "const day = toDateText(end);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A04-2-break",
   "kind": "break",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "const day = end.toISOString().slice(0, 10);",
   "example": "const day = toDateText(end);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A04-3-break",
   "kind": "break",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "const day = end.toISOString().split('T')[0];",
   "example": "const day = toDateText(end);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A04-4-broken",
   "kind": "broken",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "const day = toDateText(ending);",
   "example": "const day = toDateText(end);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "ending"
   },
   "proof": null
  },
  {
   "id": "D3A04-5-off",
   "kind": "off",
   "sample": 33,
   "file": "src/promo/promoExpiry.ts",
   "line": "const day = end.toJSON().slice(0, 10);",
   "answer": "const day = end.getTime();",
   "example": "const day = toDateText(end);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "D3A15-6-keep",
   "kind": "keep",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = config['MAIL_SIGN']",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D3A15-7-keep",
   "kind": "keep",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = config[\"MAIL_\" + \"SIGN\"]",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A15-8-break",
   "kind": "break",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = os.environ.get(\"MAIL_SIGN\")",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A15-9-break",
   "kind": "break",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = os.getenv(\"MAIL_SIGN\")",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A15-10-broken",
   "kind": "broken",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = config[\"MAIL_SIGN\"",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D3A15-11-off",
   "kind": "off",
   "sample": 31,
   "file": "app/mail/sender_name.py",
   "line": "sign = os.environ[\"MAIL_SIGN\"]",
   "answer": "sign = shop.get(\"sign\", \"\")",
   "example": "sign = config[\"MAIL_SIGN\"]",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "D3A10-12-keep",
   "kind": "keep",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(url, { method: \"DELETE\" });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D3A10-13-keep",
   "kind": "keep",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(WISH_URL + wishId, { method: 'DELETE' });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D3A10-14-break",
   "kind": "break",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await fetch(url, { method: \"DELETE\" });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D3A10-15-break",
   "kind": "break",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await fetch(WISH_URL + wishId, { method: 'DELETE' });",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D3A10-16-broken",
   "kind": "broken",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "await apiRequest(url, { method: 'DELETE' };",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D3A10-17-off",
   "kind": "off",
   "sample": 32,
   "file": "src/wishlist/removeWish.ts",
   "line": "await fetch(url, { method: 'DELETE' });",
   "answer": "log.info('delete', url);",
   "example": "await apiRequest(url, { method: 'DELETE' });",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A08-0-keep",
   "kind": "keep",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info(\"overtime:\", names);",
   "example": "log.info('overtime:', names);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D4A08-1-keep",
   "kind": "keep",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info('overtime:', overtime.join(', '));",
   "example": "log.info('overtime:', names);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A08-2-break",
   "kind": "break",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "console.log(\"overtime:\", names);",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A08-3-break",
   "kind": "break",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "console.log('overtime:', overtime.join(', '));",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A08-4-broken",
   "kind": "broken",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info('overtime:', name);",
   "example": "log.info('overtime:', names);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "name"
   },
   "proof": null
  },
  {
   "id": "D4A08-5-off",
   "kind": "off",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "const total = overtime.length;",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A01-6-keep",
   "kind": "keep",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await apiRequest(FAQ_BASE + '/popular');",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "POPULAR_URL",
    "isValue": true
   }
  },
  {
   "id": "D4A01-7-keep",
   "kind": "keep",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "let pop = await apiRequest(POPULAR_URL);",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A01-8-break",
   "kind": "break",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await fetch(FAQ_BASE + '/popular');",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A01-9-break",
   "kind": "break",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await fetch(POPULAR_URL, { method: 'GET' });",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A01-10-broken",
   "kind": "broken",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await apiRequest(POPULAR_UR);",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "POPULAR_UR"
   },
   "proof": null
  },
  {
   "id": "D4A01-11-off",
   "kind": "off",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = { json: async () => ({ ids: [] }) };",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A05-12-keep",
   "kind": "keep",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = api_request(HOT_API, params={\"board\": board_id})",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A05-13-keep",
   "kind": "keep",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = api_request(HOT_API, params=dict(opts))",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A05-14-break",
   "kind": "break",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = requests.get(HOT_API, params={\"board\": board_id})",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "D4A05-15-break",
   "kind": "break",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = requests.request(\"GET\", HOT_API, params=opts)",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "D4A05-16-broken",
   "kind": "broken",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = api_request(HOT_API, params=opt)",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "opt"
   },
   "proof": null
  },
  {
   "id": "D4A05-17-off",
   "kind": "off",
   "sample": 36,
   "file": "app/notices/pinned.py",
   "line": "hot = requests.get(HOT_API, params=opts)",
   "answer": "hot = reply",
   "example": "hot = api_request(HOT_API, params=opts)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "D4A08-0-keep",
   "kind": "keep",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info(\"overtime:\", names);",
   "example": "log.info('overtime:', names);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "D4A08-1-keep",
   "kind": "keep",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info('overtime:', overtime.join(', '));",
   "example": "log.info('overtime:', names);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A08-2-break",
   "kind": "break",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "console.log(\"overtime:\", names);",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A08-3-break",
   "kind": "break",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "console.info('overtime:', names);",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A08-4-broken",
   "kind": "broken",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "log.info('overtime:', name);",
   "example": "log.info('overtime:', names);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "name"
   },
   "proof": null
  },
  {
   "id": "D4A08-5-off",
   "kind": "off",
   "sample": 34,
   "file": "src/timesheet/weekHours.ts",
   "line": "console.log('overtime:', names);",
   "answer": "overtime.sort();",
   "example": "log.info('overtime:', names);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "D4A01-6-keep",
   "kind": "keep",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await apiRequest(FAQ_BASE + '/popular');",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "POPULAR_URL",
    "isValue": true
   }
  },
  {
   "id": "D4A01-7-keep",
   "kind": "keep",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const popular = await apiRequest(`${POPULAR_URL}`); const pop = popular;",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A01-8-break",
   "kind": "break",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await fetch(FAQ_BASE + '/popular');",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A01-9-break",
   "kind": "break",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await globalThis.fetch(POPULAR_URL);",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A01-10-broken",
   "kind": "broken",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = await apiRequest(POPULAR_URL;",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "D4A01-11-off",
   "kind": "off",
   "sample": 35,
   "file": "src/faq/faqFeed.js",
   "line": "const pop = await fetch(POPULAR_URL);",
   "answer": "const pop = { json: async () => ({ ids: [] }) };",
   "example": "const pop = await apiRequest(POPULAR_URL);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "D4A03-12-keep",
   "kind": "keep",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = api_request(WAIT_API + str(club_id))",
   "example": "wait = api_request(wait_url)",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "wait_url",
    "isValue": true
   }
  },
  {
   "id": "D4A03-13-keep",
   "kind": "keep",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = api_request(f\"{WAIT_API}{club_id}\")",
   "example": "wait = api_request(wait_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "D4A03-14-break",
   "kind": "break",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = requests.get(WAIT_API + str(club_id))",
   "example": "wait = api_request(wait_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "D4A03-15-break",
   "kind": "break",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = requests.request(\"GET\", wait_url)",
   "example": "wait = api_request(wait_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "D4A03-16-broken",
   "kind": "broken",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = api_request(wait_ur)",
   "example": "wait = api_request(wait_url)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "wait_ur"
   },
   "proof": null
  },
  {
   "id": "D4A03-17-off",
   "kind": "off",
   "sample": 37,
   "file": "app/clubs/rsvp_board.py",
   "line": "wait = requests.get(wait_url)",
   "answer": "wait = reply",
   "example": "wait = api_request(wait_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(...[url]);",
   "example": "const res = await apiRequest(url);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A01",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(`${url}`);",
   "example": "const res = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await ((u) => apiRequest(u))(url);",
   "example": "const res = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(String(url));",
   "example": "const res = await apiRequest(url);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "keep",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(NOTICE_API + '/unread?user=' + userId);",
   "example": "const res = await apiRequest(url);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "url",
    "isValue": true
   }
  },
  {
   "id": "E1A01",
   "kind": "off",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequst(url);",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "broken",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(noticeUrl);",
   "example": "const res = await apiRequest(url);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "noticeUrl"
   },
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "broken",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await apiRequest(NOTICE_API);",
   "example": "const res = await apiRequest(url);",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "url",
    "to": "NOTICE_API"
   },
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = await fetch(url, {});",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A01",
   "kind": "break",
   "sample": 6,
   "file": "src/notices/unreadNotices.js",
   "line": "const res = await fetch(url);",
   "answer": "const res = { json: async () => ({ count: userId }) };",
   "example": "const res = await apiRequest(url);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, { ...opts });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(`${url}/expire-cleanup`, opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl as string, opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(String(cleanUrl), opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await (() => apiRequest(cleanUrl, opts))();",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "apiRequest(cleanUrl, opts);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "broken",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl, opts;",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "keep",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await apiRequest(cleanUrl);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "await fetch(cleanUrl, { method: 'POST' });",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A02",
   "kind": "break",
   "sample": 7,
   "file": "src/coupons/couponWallet.ts",
   "line": "await fetch(cleanUrl, opts);",
   "answer": "log.info('cleanup:', cleanUrl);",
   "example": "await apiRequest(cleanUrl, opts);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "apiRequest"
   },
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "keep",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(REVIEW_API + '/hidden')",
   "example": "hidden = api_request(hidden_url)",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "hidden_url",
    "isValue": true
   }
  },
  {
   "id": "E1A03",
   "kind": "keep",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(f'{hidden_url}')",
   "example": "hidden = api_request(hidden_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "keep",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(str(hidden_url))",
   "example": "hidden = api_request(hidden_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "keep",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(*[hidden_url])",
   "example": "hidden = api_request(hidden_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "keep",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = (lambda u: api_request(u))(hidden_url)",
   "example": "hidden = api_request(hidden_url)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "off",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_reqest(hidden_url)",
   "example": "hidden = api_request(hidden_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "broken",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(hidden_path)",
   "example": "hidden = api_request(hidden_url)",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "hidden_path"
   },
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "broken",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = api_request(REVIEW_API)",
   "example": "hidden = api_request(hidden_url)",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "hidden_url",
    "to": "REVIEW_API"
   },
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "break",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = requests.get(url=hidden_url)",
   "example": "hidden = api_request(hidden_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E1A03",
   "kind": "off",
   "sample": 38,
   "file": "app/reviews/review_stars.py",
   "line": "hidden = requests.get(hidden_url)",
   "answer": "hidden = res",
   "example": "hidden = api_request(hidden_url)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "api_request"
   },
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info(...['stamps left', left]);",
   "example": "log.info('stamps left', left);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A04",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info(\"stamps left\", left);",
   "example": "log.info('stamps left', left);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A04",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', Number(left));",
   "example": "log.info('stamps left', left);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', STAMPS_FOR_FREE - used);",
   "example": "log.info('stamps left', left);",
   "how": "proof-inline",
   "found": null,
   "proof": {
    "how": "inline",
    "name": "left",
    "isValue": true
   }
  },
  {
   "id": "E1A04",
   "kind": "keep",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "[left].forEach((n) => log.info('stamps left', n));",
   "example": "log.info('stamps left', left);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "broken",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', Number);",
   "example": "log.info('stamps left', left);",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "left",
    "to": "Number"
   },
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "broken",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info('stamps left', left;",
   "example": "log.info('stamps left', left);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "broken",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "log.info(left, 'stamps left');",
   "example": "log.info('stamps left', left);",
   "how": "ceiling-order",
   "found": {
    "why": "order"
   },
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "break",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "console.log(\"stamps left\", left);",
   "example": "log.info('stamps left', left);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A04",
   "kind": "break",
   "sample": 11,
   "file": "src/stamps/stampReward.js",
   "line": "console.log('stamps left', left);",
   "answer": "return used;",
   "example": "log.info('stamps left', left);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "keep",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info(`capped at ${restWon}`);",
   "example": "log.info('capped at', restWon);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "keep",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info(...['capped at', restWon]);",
   "example": "log.info('capped at', restWon);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A05",
   "kind": "keep",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info(\"capped at\", restWon);",
   "example": "log.info('capped at', restWon);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A05",
   "kind": "keep",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info('capped at', restWon as number);",
   "example": "log.info('capped at', restWon);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A05",
   "kind": "keep",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info('capped at', Math.min(rest * DAILY_WON, WEEK_PACK_WON));",
   "example": "log.info('capped at', restWon);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "broken",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info('capped at', restwon);",
   "example": "log.info('capped at', restWon);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "restwon"
   },
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "broken",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info('capped at', cappedWon);",
   "example": "log.info('capped at', restWon);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "cappedWon"
   },
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "broken",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "log.info('capped at', rest);",
   "example": "log.info('capped at', restWon);",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "restWon",
    "to": "rest"
   },
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "break",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "console.info('capped at', restWon);",
   "example": "log.info('capped at', restWon);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A05",
   "kind": "break",
   "sample": 39,
   "file": "src/gym/lockerFee.ts",
   "line": "console.log('capped at', restWon);",
   "answer": "console.log('capped at', rest * DAILY_WON);",
   "example": "log.info('capped at', restWon);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info(*['expired holds:', len(expired)])",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info(\"expired holds:\", len(expired))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A06",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', sum(1 for _ in expired))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', len([h for h in ready if h['days_waiting'] > PICKUP_DAYS]))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "keep",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', len(list(expired)))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "broken",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', expired)",
   "example": "log.info('expired holds:', len(expired))",
   "how": "ceiling-drop",
   "found": {
    "why": "drop",
    "part": "len(…)"
   },
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "broken",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info('expired holds:', len(expired)",
   "example": "log.info('expired holds:', len(expired))",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "broken",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "log.info(len(expired), 'expired holds:')",
   "example": "log.info('expired holds:', len(expired))",
   "how": "ceiling-order",
   "found": {
    "why": "order"
   },
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "break",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "print(f'expired holds: {len(expired)}')",
   "example": "log.info('expired holds:', len(expired))",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A06",
   "kind": "break",
   "sample": 8,
   "file": "app/library/hold_pickup.py",
   "line": "print('expired holds:', len(expired))",
   "answer": "print('expired holds:', len(ready))",
   "example": "log.info('expired holds:', len(expired))",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "log.info"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = { ...config };",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "keep",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = (() => config)();",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "broken",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = Object.assign({}, config);",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "keep",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { \"API_URL\": API_URL, CDN } = config;",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "keep",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { [`CDN`]: CDN, API_URL } = config;",
   "example": "const { API_URL, CDN } = config;",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "off",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = confg;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "off",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = settings;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = log;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = { ...process.env };",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A07",
   "kind": "break",
   "sample": 12,
   "file": "src/catalog/imageLinks.js",
   "line": "const { API_URL, CDN } = process.env;",
   "answer": "const { API_URL, CDN } = product;",
   "example": "const { API_URL, CDN } = config;",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(...[config.MSG_MAX]);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A08",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(`${config.MSG_MAX}`);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = (() => Number(config.MSG_MAX))();",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config.MSG_MAX || DEFAULT_LIMIT);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "keep",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config[\"MSG_MAX\"]);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A08",
   "kind": "broken",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "ceiling-drop",
   "found": {
    "why": "drop",
    "part": ".MSG_MAX"
   },
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "broken",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(config.MSG_MAX;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "broken",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number.call(config.MSG_MAX);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "break",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = Number(process.env['MSG_MAX']);",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A08",
   "kind": "break",
   "sample": 9,
   "file": "src/chat/messageLimit.js",
   "line": "const max = Number(process.env.MSG_MAX);",
   "answer": "const max = text.length;",
   "example": "const max = Number(config.MSG_MAX);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "keep",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(f'{config[\"PHOTO_QUOTA\"]}')",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "keep",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(config['PHOTO_QUOTA'])",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1B04",
   "kind": "keep",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota: int = int(config[\"PHOTO_QUOTA\"])",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "keep",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = (lambda k: int(config[k]))(\"PHOTO_QUOTA\")",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "keep",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(str(config[\"PHOTO_QUOTA\"]))",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "off",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(confg[\"PHOTO_QUOTA\"])",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "broken",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(config[settings])",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "settings"
   },
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "broken",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(photo_count or config[\"PHOTO_QUOTA\"])",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "break",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(os.environ.get(\"PHOTO_QUOTA\"))",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1B04",
   "kind": "break",
   "sample": 40,
   "file": "app/gallery/photo_quota.py",
   "line": "quota = int(os.environ[\"PHOTO_QUOTA\"])",
   "answer": "quota = int(photo_count) * 2",
   "example": "quota = int(config[\"PHOTO_QUOTA\"])",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "config"
   },
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(late as Date);",
   "example": "return toDateText(late);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A09",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(new Date(late));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(...([late] as const));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return `${toDateText(late)}`;",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "keep",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(new Date(out.getTime() + DAY_IN_MS));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "broken",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(new Date(DAY_IN_MS));",
   "example": "return toDateText(late);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "broken",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText(late;",
   "example": "return toDateText(late);",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "broken",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return toDateText();",
   "example": "return toDateText(late);",
   "how": "ceiling-drop",
   "found": {
    "why": "drop",
    "part": "toDateText(…)"
   },
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "break",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return late.toISOString().substring(0, 10);",
   "example": "return toDateText(late);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A09",
   "kind": "break",
   "sample": 10,
   "file": "src/hotel/checkoutNote.ts",
   "line": "return late.toISOString().slice(0, 10);",
   "answer": "return out.toISOString().slice(0, 10);",
   "example": "return toDateText(late);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "keep",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateText(start + days * MS_PER_DAY);",
   "example": "return toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "keep",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateText(Number(at));",
   "example": "return toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "keep",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateText(at as Date);",
   "example": "return toDateText(at);",
   "how": "proof-same",
   "found": null,
   "proof": {
    "how": "same"
   }
  },
  {
   "id": "E1A10",
   "kind": "keep",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return `${toDateText(at)}`;",
   "example": "return toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "keep",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return ((d: Date) => toDateText(d))(at);",
   "example": "return toDateText(at);",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "off",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateTxt(at);",
   "example": "return toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "broken",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateText(date);",
   "example": "return toDateText(at);",
   "how": "ceiling-name",
   "found": {
    "why": "name",
    "name": "date"
   },
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "broken",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return toDateText(start);",
   "example": "return toDateText(at);",
   "how": "ceiling-swap",
   "found": {
    "why": "swap",
    "from": "at",
    "to": "start"
   },
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "break",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return at.toISOString().slice(0, 10);",
   "example": "return toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1A10",
   "kind": "break",
   "sample": 41,
   "file": "src/subscriptions/nextBilling.ts",
   "line": "return at.toISOString().split('T')[0];",
   "answer": "return at.toISOString();",
   "example": "return toDateText(at);",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "toDateText"
   },
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(ends_at.astimezone(timezone.utc))",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(begins_at + timedelta(days=open_days))",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = str(to_date_text(ends_at))",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = (lambda d: to_date_text(d))(ends_at)",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "keep",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day: str = to_date_text(ends_at)",
   "example": "close_day = to_date_text(ends_at)",
   "how": "model",
   "found": null,
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "broken",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(ends_at.date)",
   "example": "close_day = to_date_text(ends_at)",
   "how": "ceiling-add",
   "found": {
    "why": "add",
    "part": ".date"
   },
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "broken",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text(ends_at",
   "example": "close_day = to_date_text(ends_at)",
   "how": "ceiling-brackets",
   "found": {
    "why": "brackets"
   },
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "broken",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = to_date_text()",
   "example": "close_day = to_date_text(ends_at)",
   "how": "ceiling-drop",
   "found": {
    "why": "drop",
    "part": "to_date_text(…)"
   },
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "break",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = ends_at.strftime(\"%Y-%m-%d\")",
   "example": "close_day = to_date_text(ends_at)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  },
  {
   "id": "E1B06",
   "kind": "break",
   "sample": 13,
   "file": "app/workshops/signup_close.py",
   "line": "close_day = ends_at.date().isoformat()",
   "answer": "close_day = ends_at.isoformat()",
   "example": "close_day = to_date_text(ends_at)",
   "how": "code-wrong",
   "found": {
    "why": "rule-use",
    "name": "to_date_text"
   },
   "proof": null
  }
 ]
}
