# vehicle-table — 車款持有成本參考表

用來記錄每個車款的折價率與保養費用，作為購車成本評估的參考值。
稅金、保險刻意不記（與車種幾乎無關）。

## 檔案結構

| 路徑 | 用途 |
|---|---|
| `schema/vehicle.schema.json` | JSON Schema，定義欄位與規則 |
| `data/vehicles.json` | 正式資料（array，一台車一個 element） |
| `examples/vehicles.example.json` | 填寫範例（數字是示意，非真實行情） |
| `validate.py` | 驗證 + 自動重算衍生欄位 |
| `tools/check_records.py` | **合併前**檢查 agent 產出的單車記錄（殘值遞減、收購價、無衍生欄位） |
| `tools/build_web_data.py` | 把 `data/vehicles.json` 拆成頁面用的兩個檔 |
| `web/car-data.js` | 產生檔：排行榜、表格、圖表要的精簡欄位（首屏載入） |
| `web/car-detail.js` | 產生檔：來源與推算紀錄（開明細才載入） |
| `index.html` | 線上版首頁，直接轉到 `web/`（車價週報） |
| `cost.html` | 檢視頁「真實養車成本」：排行榜、成本結構、完整比較、並排比較、廠牌、明細抽屜 |
| `web/index.html`、`core.js`、`core.css` | 檢視頁「車價週報」：殘值分布、排行、各預算最省、可搜尋的行情表 |
| `build_web.py` | 產生「車價週報」用的 `web/data.json` |
| `data/used-listings.md` | 中古車開價（車商開價，標題有擷取日期） |
| `old.html` | 最早的檢視頁 |
| `docs/METHODOLOGY.md` | **數字怎麼推估出來的** —— 成本模型、五階段工作流、已知弱點 |
| `docs/agent-rules.md` | 可直接貼進 prompt 的 agent 規則原文 |
| `TODO.md` | 已知但還沒修的資料品質問題 |

要新增車款或更新行情，**先讀 `docs/METHODOLOGY.md`**。裡面每一條規則都對應一個真實
踩過的坑，照著做才不會產出看起來合理但其實錯掉的數字。

## 線上版

https://yingray.github.io/vehicle-table/ （車價週報）

https://yingray.github.io/vehicle-table/cost.html （真實養車成本）

GitHub Pages 從 `gh-pages` 分支的根目錄出站，內容與 `main` 相同。
更新站台的方式：把要上線的 commit 推到 `gh-pages`。

```sh
git push origin main:gh-pages
```

`.nojekyll` 讓 Pages 跳過 Jekyll，直接照原樣送出檔案。

## 本機檢視

```sh
python3 tools/build_web_data.py   # 改過 data/vehicles.json 才需要重跑
python3 -m http.server 8791
# 瀏覽器開 http://127.0.0.1:8791/cost.html
```

另一個檢視頁「車價週報」在 `web/`，讀 `web/data.json`：

```sh
python3 build_web.py                       # 改過 data/ 才需要重跑
# 用上面同一個 server 開 http://127.0.0.1:8791/web/
```

`cost.html` 讀 `web/car-data.js`，不直接讀 `data/vehicles.json` —— 原始檔有 3.7 MB，
其中九成是來源說明文字。`tools/build_web_data.py` 把它拆成首屏要的精簡資料
（`web/car-data.js`）與開明細才載入的來源紀錄（`web/car-detail.js`）。
兩個都是產生檔，直接編輯會在下次重跑時被蓋掉。

頁面用 ES module 載資料，瀏覽器會擋住 `file://`，所以一定要用上面的 server 開，
雙擊沒有用。字型走 Google Fonts（Chivo / Chivo Mono / Noto Sans TC），
離線時退回系統字型，其餘功能不受影響。

上方可切換持有年限（1 / 3 / 5 / 7 / 10 年）、單位（總額 / 每年 / 每月）與排序方式。
四個呈現選項用網址參數調整：

| 參數 | 值 | 預設 |
|---|---|---|
| `basis` | `兩者並列` / `自售價` / `車商收購價` | `兩者並列` |
| `barColor` | `廠牌識別色` / `單色琥珀` | `廠牌識別色` |
| `confidence` | `0` 關閉信心標記 | 顯示 |
| `rankCount` | 5–40，排行榜預設顯示幾名 | `15` |

### 車體型式與價格帶

`body`（房車 / SUV / 旅行車 / MPV / 跑車）不在 schema 裡，由
`tools/build_web_data.py` 的 `BODY_BY_MODEL` 對照表指定。新增車款時如果沒有對照，
建置會直接失敗 —— 這是刻意的，分類要由人決定。`band`（價格帶）則由 `real_cost` 自動分級。

## 資料現況與可信度

`data/vehicles.json` 目前有 177 台台灣市場車款，數字是查證後填入，不是示意值。
每個估價點都帶 `source` / `confidence` / `as_of`，共引用 2,661 筆來源。

| 廠牌 | 台數 | | 動力 | 台數 | | 車體 | 台數 |
|---|---|---|---|---|---|---|---|
| Lexus | 31 | | 汽油 | 92 | | SUV | 93 |
| Mercedes-Benz | 29 | | 純電 | 36 | | 房車 | 48 |
| BMW | 28 | | 油電 | 32 | | 旅行車 | 19 |
| Toyota | 21 | | 插電油電 | 11 | | MPV | 10 |
| Audi | 21 | | 柴油 | 6 | | 跑車 | 7 |
| Volvo | 11 | |  |  | |  |  |
| Honda | 6 | |  |  | |  |  |
| Tesla | 5 | |  |  | |  |  |
| Land Rover | 5 | |  |  | |  |  |
| Hyundai | 3 | |  |  | |  |  |
| Nissan | 3 | |  |  | |  |  |
| Volkswagen / Foxtron / Mazda / MG / Suzuki / Porsche / Ford / Kia / Mitsubishi | 2 / 2 / 2 / 2 / 2 / 1 / 1 / 1 / 1 | |  |  | |  |  |

885 個殘值估價點的可信度分布：

| 年份 | high | medium | low |
|---|---|---|---|
| 1 年 | 20 | 111 | 46 |
| 3 年 | 17 | 118 | 42 |
| 5 年 | 7 | 82 | 88 |
| 7 年 | 1 | 18 | 158 |
| 10 年 | 0 | 3 | 174 |

**7 年與 10 年幾乎全部是 `low`，這是結構性的**：這些車幾乎都是現行世代新車，
市場上根本沒有 7 年以上的成交紀錄。這些數字的做法是拿上一代車型在該車齡的
真實中古行情，換算成保值率後套到這台車上，`source` 欄位裡有寫明是外推。
拿來排序、比較高低是可靠的；拿單一絕對值當精算基礎則不行。

實測 177 台的結果，**折舊佔 10 年總成本 69%–89%**，保養佔剩下的部分。
所以選車時二手保值率的權重，應該遠高於保養便宜與否。

折讓一律不含政府補助：2,000cc 以下新車的 5 萬元貨物稅減免、汰舊換新都沒有扣掉。

每個年份的查價日期在 `as_of`：只有真的看到 12 月開價的年份才標 2026-12-25，其餘保留 8 月日期。
停售的車標 `on_sale: false`，`list_price` 是最後牌價。

跨車款交叉檢查已於 2026-08-22 跑完（七個視角 + 對抗式反駁驗證），
2026-12-25 更新行情時再做一次。結果與還沒解的疑點記在 `TODO.md`。

## 欄位對照（你的原始名詞 → schema 欄位）

| 原始名詞 | 欄位 | 說明 |
|---|---|---|
| 買入費用 | `purchase.list_price` | 牌價 |
| 真實買入費用 | `purchase.real_cost` | 實際付的：牌價 − 折讓 + 領牌雜費 |
| 賣出費用 | `selling_costs.total` | 賣車時的交易成本（過戶、整備、平台費） |
| 自行賣出估價 (1,3,5,7,10 年) | `value_checkpoints[].private_sale_price` | 每個年份一筆 |
| （備用）車商收購價 | `value_checkpoints[].dealer_tradein_price` | 選填 |
| 保養粗估費用 | `maintenance.checkpoints[].period_cost` | 「距上一個檢查點」的花費，不是累計 |

## 填寫規則

1. **一台車 = 一個 document**，`id` 用 slug（`toyota-corolla-cross-2024-hybrid`）。
   同車款不同動力（油電 vs 純油）拆成不同 document，因為折價曲線差很多。
2. **年份只准 1 / 3 / 5 / 7 / 10**，每台車都用同一組檢查點才能互相比較。
3. **每個估價都要填 `assumed_km`**：行情是看里程帶報價的。你一年開 6000–8000 km，
   低於台灣平均（約 10000–15000 km），所以你的車在同年份會落在「低里程」帶，
   估價時要拿低里程的成交價來填，這就是為什麼 km 要記下來。
4. **比例一律以 `real_cost` 為分母**：折價是相對「你實際付了多少」，不是牌價。
5. **每筆估價都要填 `source` / `confidence` / `as_of`**：行情會變，
   之後回頭看才知道這個數字是幾月、根據什麼、多可信。大約一年回頭更新一次。
6. **標了 DERIVED 的欄位不要手算**（`retention_ratio`、`depreciation_amount`、
   `cumulative_cost`、整個 `cost_summary`），填完原始數字後跑：

   ```sh
   python3 validate.py data/vehicles.json --fix
   ```

   它會重算所有衍生欄位並寫回檔案。不帶 `--fix` 則只檢查、不改檔。

## 新增一台車的流程

1. 從 `examples/vehicles.example.json` 複製一個 element 到 `data/vehicles.json`。
2. 填 `purchase`（牌價、折讓、雜費、實付）。
3. 到 8891 / 車商報價查該車款 1/3/5/7/10 年、對應低里程帶的售價，
   填進 `value_checkpoints[].private_sale_price`。
4. 查原廠保養手冊或車主社群，粗估各區間保養費填 `period_cost`。
5. 派 agent 產出的記錄先各自存成一個 JSON，合併前跑
   `python3 tools/check_records.py <暫存目錄>/*.json`。它擋的是 `validate.py` 擋不到的
   錯：殘值沒有嚴格遞減、車商收購價高於自售價、記錄裡塞了衍生欄位。
6. 合併後跑 `python3 validate.py data/vehicles.json --fix`，再跑
   `python3 tools/build_web_data.py` 把新車帶進頁面。
   新車型還要在 `build_web_data.py` 的 `BODY_BY_MODEL` 補車體分類，否則建置會直接失敗。
7. `cost_summary` 就是答案：每年攤提成本 (`cost_per_year`) 與每公里成本 (`cost_per_km`)，
   拿這兩個數字跨車款比較。
