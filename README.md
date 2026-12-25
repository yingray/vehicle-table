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
| `web/` | 檢視頁「車價週報」：殘值分布、排行、各預算最省、完整行情表 |
| `build_web.py` | 產生 `web/data.json` |
| `data/used-listings.md` | 中古車開價（2026-08-11 與 2026-12-25 擷取） |
| `old.html` | 舊的檢視頁 |
| `docs/METHODOLOGY.md` | **數字怎麼推估出來的** —— 成本模型、五階段工作流、已知弱點 |
| `docs/agent-rules.md` | 可直接貼進 prompt 的 agent 規則原文 |
| `TODO.md` | 已知但還沒修的資料品質問題 |

要新增車款或更新行情，**先讀 `docs/METHODOLOGY.md`**。裡面每一條規則都對應一個真實
踩過的坑，照著做才不會產出看起來合理但其實錯掉的數字。

## 檢視

```sh
python3 build_web.py                       # 資料有改才需要跑
python3 -m http.server 8791 -d web
# 瀏覽器開 http://127.0.0.1:8791/
```

頁面讀 `web/data.json`，由 `build_web.py` 從 `data/vehicles.json` 與
`data/used-listings.md`（8891 中古開價）產生。改完資料要重跑，頁面才會更新。
字型用 Google Fonts，圖表與車圖是手刻的 HTML／SVG。

舊頁面保留在 `old.html`，要從專案根目錄開 server 才讀得到資料。

## 資料現況與可信度

`data/vehicles.json` 目前有 144 台台灣市場車款，數字是查證後填入，不是示意值。
其中 114 台查於 2026 年 8 月，30 台熱門車（依 2026 年 11 月掛牌排行挑選）查於 2026-12-25。
每個估價點都帶 `source` / `confidence` / `as_of`，共引用 1831 筆來源。
720 個殘值估價點的可信度分布：

| 年份 | high | medium | low |
|---|---|---|---|
| 1 年 | 20 | 84 | 40 |
| 3 年 | 13 | 106 | 25 |
| 5 年 | 6 | 57 | 81 |
| 7 年 | 1 | 20 | 123 |
| 10 年 | 0 | 2 | 142 |

折讓一律不含政府補助：2,000cc 以下新車的 5 萬元貨物稅減免、汰舊換新都沒有扣掉。

**7 年與 10 年幾乎全部是 `low`，這是結構性的**：這些車幾乎都是現行世代新車，
市場上根本沒有 7 年以上的成交紀錄。這些數字的做法是拿上一代車型在該車齡的
真實中古行情，換算成保值率後套到這台車上，`source` 欄位裡有寫明是外推。
拿來排序、比較高低是可靠的；拿單一絕對值當精算基礎則不行。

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
5. 跑 `python3 validate.py data/vehicles.json --fix`。
6. `cost_summary` 就是答案：每年攤提成本 (`cost_per_year`) 與每公里成本 (`cost_per_km`)，
   拿這兩個數字跨車款比較。
